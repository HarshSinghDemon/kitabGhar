import ePub from 'epubjs';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Highlighter,
  Keyboard,
  List,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Search,
  Settings,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import useAuth from '../../hooks/useAuth.js';
import { fetchBookDetail } from '../../services/bookService.js';
import * as readerService from '../../services/readerService.js';
import {
  getLocalProgress,
  getLocalReaderPrefs,
  saveLocalProgress,
  saveLocalReaderPrefs,
} from '../../utils/readerCache.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const READER_THEMES = {
  light: 'bg-[#F4F2EA] text-[#252522] border-[#DCD9D0]',
  dark: 'bg-[#1C1B1A] text-[#F4F0E9] border-[#403D38]',
  sepia: 'bg-[#EFE5CF] text-[#3A2A1D] border-[#D7C6A5]',
  'high-contrast': 'bg-black text-white border-white',
};

const WIDTH_CLASSES = {
  narrow: 'max-w-[640px]',
  medium: 'max-w-[740px]',
  wide: 'max-w-[900px]',
};

export function BookReaderPage() {
  const { user } = useAuth();
  const { ebookId: rawId, slug } = useParams();
  const [resolvedId, setResolvedId] = useState(() => (/^\d+$/.test(rawId || '') ? Number(rawId) : null));
  const ebookId = resolvedId;

  const [session, setSession] = useState(null);
  const [activeFormat, setActiveFormat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mobiNotice, setMobiNotice] = useState(null);

  // Reader state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [currentLocation, setCurrentLocation] = useState('');
  const [pageText, setPageText] = useState('');
  const [toc, setToc] = useState([]);
  const [progressPercent, setProgressPercent] = useState(0);
  const [syncVersion, setSyncVersion] = useState(1);
  const [syncStatus, setSyncStatus] = useState('Synced');

  // Sidebars & Modals
  const [drawer, setDrawer] = useState(null); // 'toc' | 'bookmarks' | 'annotations' | 'search' | 'settings' | 'discuss'
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pdfZoom, setPdfZoom] = useState(1.0);
  const [chapterInfo, setChapterInfo] = useState('');

  // Customization Preferences
  const [prefs, setPrefs] = useState(() => ({
    theme: 'light',
    fontSize: 18,
    fontFamily: 'serif',
    lineHeight: 1.75,
    paragraphSpacing: 1.0,
    readingWidth: 'medium',
    pageLayout: 'paginated',
    ttsRate: 1.0,
    reducedMotion: false,
    ...(getLocalReaderPrefs() || {}),
  }));

  // Search within book
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchingBook, setSearchingBook] = useState(false);

  // Annotations & Sharing & Discussions
  const [noteForm, setNoteForm] = useState({ highlightedText: '', note: '', color: 'yellow', visibility: 'private' });
  const [shareForm, setShareForm] = useState({ permission: 'read_notes', expiresInHours: 72, recipientEmail: '' });
  const [createdShareUrl, setCreatedShareUrl] = useState('');
  const [discussions, setDiscussions] = useState([]);
  const [discussionMsg, setDiscussionMsg] = useState('');

  // Text-to-Speech
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [ttsState, setTtsState] = useState('idle'); // 'idle' | 'playing' | 'paused'

  // Refs for PDF.js & EPUB.js
  const readerRootRef = useRef(null);
  const pdfCanvasRef = useRef(null);
  const pdfDocRef = useRef(null);
  const epubMountRef = useRef(null);
  const epubBookRef = useRef(null);
  const epubRenditionRef = useRef(null);
  const renditionReadyRef = useRef(false);
  const syncDebounceRef = useRef(null);
  const sessionTimerRef = useRef(Date.now());

  // 0. Resolve slug to numeric ebookId if /read/:slug is used
  useEffect(() => {
    const param = rawId || slug;
    if (!param) return;
    if (/^\d+$/.test(param)) {
      setResolvedId(Number(param));
      return;
    }
    let active = true;
    fetchBookDetail(param)
      .then((res) => {
        const b = res?.book || res;
        if (active && b?.id) setResolvedId(b.id);
        else if (active) setError('Book not found.');
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Unable to locate this eBook.');
      });
    return () => {
      active = false;
    };
  }, [rawId, slug]);

  // 1. Load reader session & preferences (supports authenticated & free public-domain reading)
  useEffect(() => {
    if (!ebookId) return undefined;
    let active = true;
    setLoading(true);
    setError(null);

    const loadSession = async () => {
      if (user) {
        const [sess, disc] = await Promise.all([
          readerService.fetchReaderSession(ebookId),
          readerService.fetchBookDiscussions(ebookId),
        ]);
        return { sess, disc, isPublicGuest: false };
      }

      const detail = await fetchBookDetail(ebookId);
      const book = detail?.book || detail;
      if (!book || Number(book.price) > 0) {
        throw new Error('Sign in required to read this edition.');
      }
      const fullFiles = (book.files || []).filter((f) => !f.isSample);
      const availableFormats = fullFiles.length > 0 ? fullFiles.map((f) => f.format) : ['epub'];
      const cachedProg = getLocalProgress(ebookId);
      return {
        sess: {
          book: { ...book, availableFormats },
          shelfStatus: 'currently_reading',
          progress: cachedProg || {
            currentPage: 1,
            totalPages: book.pageCount || 1,
            progressPercent: 0,
            version: 1,
          },
          bookmarks: [],
          annotations: [],
          isPublicGuest: true,
        },
        disc: [],
      };
    };

    loadSession()
      .then(({ sess, disc }) => {
        if (!active) return;
        setSession(sess);
        setDiscussions(disc || []);
        if (sess.preferences) setPrefs((p) => ({ ...p, ...sess.preferences }));
        if (sess.progress) {
          setCurrentPage(sess.progress.currentPage || 1);
          setTotalPages(sess.progress.totalPages || sess.book.pageCount || 1);
          setCurrentLocation(sess.progress.currentLocation || '');
          setProgressPercent(Number(sess.progress.progressPercent || 0));
          setSyncVersion(sess.progress.version || 1);
        }
        const formats = sess.book.availableFormats || [];
        const preferred = formats.includes('epub') ? 'epub' : formats.includes('pdf') ? 'pdf' : formats[0] || 'epub';
        setActiveFormat(preferred);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [ebookId, speechSupported, user]);

  // 2. Render PDF page
  const renderPdfPage = useCallback(async (pageNum) => {
    const pdfDoc = pdfDocRef.current;
    const canvas = pdfCanvasRef.current;
    if (!pdfDoc || !canvas) return;

    const safePage = Math.min(Math.max(1, pageNum), pdfDoc.numPages);
    const page = await pdfDoc.getPage(safePage);
    const viewport = page.getViewport({ scale: (prefs.fontSize / 12) * pdfZoom });
    const ctx = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    await page.render({ canvasContext: ctx, viewport }).promise;

    const textContent = await page.getTextContent();
    const extracted = textContent.items.map((item) => item.str).join(' ');
    setPageText(extracted);
    setCurrentPage(safePage);
    setTotalPages(pdfDoc.numPages);
    setCurrentLocation(`page:${safePage}`);
    const pct = Number(((safePage / pdfDoc.numPages) * 100).toFixed(2));
    setProgressPercent(pct);
  }, [prefs.fontSize, pdfZoom]);

  // 3. Load binary stream when format changes
  useEffect(() => {
    if (!session || !activeFormat) return undefined;
    let cancelled = false;
    setMobiNotice(null);

    const loadDocument = async () => {
      try {
        const buffer = await readerService.fetchReaderBinary(
          ebookId,
          activeFormat,
          Boolean(session.isPublicGuest)
        );
        if (cancelled) return;

        if (activeFormat === 'pdf') {
          const loadingTask = pdfjsLib.getDocument({ data: buffer });
          const pdfDoc = await loadingTask.promise;
          if (cancelled) return;
          pdfDocRef.current = pdfDoc;
          const outline = await pdfDoc.getOutline().catch(() => []);
          setToc(
            (outline || []).map((item, idx) => ({
              id: `pdf-toc-${idx}`,
              label: item.title,
              dest: item.dest,
            }))
          );
          await renderPdfPage(session.progress?.currentPage || 1);
        } else {
          // EPUB or converted MOBI->EPUB
          if (epubBookRef.current) {
            epubBookRef.current.destroy();
          }
          const book = ePub(buffer);
          epubBookRef.current = book;
          await book.ready;
          const nav = await book.loaded.navigation;
          setToc(
            (nav?.toc || []).map((item, idx) => ({
              id: `epub-toc-${idx}`,
              label: item.label,
              href: item.href,
            }))
          );

          if (epubMountRef.current) {
            renditionReadyRef.current = false;
            epubMountRef.current.innerHTML = '';
            const rendition = book.renderTo(epubMountRef.current, {
              width: '100%',
              height: 620,
              flow: prefs.pageLayout === 'scrolled' ? 'scrolled-doc' : 'paginated',
              spread: 'none',
              minSpreadWidth: 99999,
            });
            epubRenditionRef.current = rendition;

            const spineLen = Math.max(1, book.spine?.length || nav?.toc?.length || 1);

            const updateWholeBookPosition = (loc) => {
              const cfi = loc?.start?.cfi || '';
              const spineIdx = Number(loc?.start?.index || 0);
              const dispPage = Number(loc?.start?.displayed?.page || 1);
              const dispTotal = Math.max(1, Number(loc?.start?.displayed?.total || 1));
              setChapterInfo(`Ch ${spineIdx + 1}/${spineLen}`);

              let nextPage = dispPage;
              let nextTotal = dispTotal;
              let nextPct = 0;

              if (book.locations?.length() > 0 && cfi) {
                const totalLocs = book.locations.length();
                const locNum = Math.max(1, Math.min(totalLocs, Number(book.locations.locationFromCfi(cfi)) + 1));
                nextPage = locNum;
                nextTotal = totalLocs;
                nextPct = Number(((locNum / totalLocs) * 100).toFixed(2));
              } else {
                const approxFrac = Math.min(1, (spineIdx + (dispPage - 1) / dispTotal) / spineLen);
                nextPct = Number((approxFrac * 100).toFixed(2));
              }

              setCurrentLocation(cfi);
              setCurrentPage(nextPage);
              setTotalPages(nextTotal);
              setProgressPercent(nextPct);
              saveLocalProgress(ebookId, {
                currentLocation: cfi,
                currentPage: nextPage,
                totalPages: nextTotal,
                progressPercent: nextPct,
              });
            };

            rendition.on('relocated', updateWholeBookPosition);

            rendition.on('keydown', (evt) => {
              if (evt.key === 'ArrowRight' || evt.key === 'PageDown') {
                rendition.next().catch(() => {});
              } else if (evt.key === 'ArrowLeft' || evt.key === 'PageUp') {
                rendition.prev().catch(() => {});
              }
            });

            rendition.on('selected', (cfiRange, contents) => {
              const selText = contents?.window?.getSelection?.()?.toString?.() || '';
              if (selText.trim()) {
                setNoteForm((p) => ({ ...p, highlightedText: selText.trim() }));
                setDrawer('annotations');
              }
            });

            const startLoc = session.progress?.currentLocation?.startsWith('epubcfi')
              ? session.progress.currentLocation
              : undefined;
            await rendition.display(startLoc);
            renditionReadyRef.current = true;

            // Generate sequential whole-book locations (750 chars/page) for true 1-page-per-click navigation
            book.locations
              .generate(750)
              .then(() => {
                if (!cancelled && rendition.currentLocation) {
                  const cur = rendition.currentLocation();
                  if (cur?.start) updateWholeBookPosition(cur);
                }
              })
              .catch(() => {});
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (err.status === 422) {
            setMobiNotice(err.message);
          } else {
            setError(err.message);
          }
        }
      }
    };

    loadDocument();

    return () => {
      cancelled = true;
      if (epubBookRef.current) {
        try {
          epubBookRef.current.destroy();
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, [ebookId, activeFormat, session, prefs.pageLayout]);

  // Apply EPUB rendition theme & font styling dynamically
  useEffect(() => {
    const rendition = epubRenditionRef.current;
    if (!rendition) return;
    const bgMap = {
      light: '#F4F2EA',
      dark: '#121018',
      sepia: '#F4EAD5',
      'high-contrast': '#000000',
    };
    const fgMap = {
      light: '#1B1924',
      dark: '#F1EDE4',
      sepia: '#3A2A1D',
      'high-contrast': '#FFFFFF',
    };
    rendition.themes.default({
      body: {
        background: `${bgMap[prefs.theme]} !important`,
        color: `${fgMap[prefs.theme]} !important`,
        'font-size': `${prefs.fontSize}px !important`,
        'line-height': `${prefs.lineHeight} !important`,
        'padding-left': '16px !important',
        'padding-right': '16px !important',
        'font-family':
          prefs.fontFamily === 'dyslexic'
            ? 'Verdana, Arial, sans-serif !important'
            : prefs.fontFamily === 'sans'
              ? '"DM Sans", sans-serif !important'
              : 'Literata, Newsreader, Georgia, serif !important',
      },
      p: {
        'margin-bottom': `${prefs.paragraphSpacing || 1.0}em !important`,
      },
      'h1, h2, h3': {
        'font-family': 'Newsreader, Georgia, serif !important',
        'font-weight': '500 !important',
        'margin-bottom': '0.8em !important',
      },
    });
  }, [prefs]);

  // 4. Debounced Progress Sync helper
  const syncProgressNow = useCallback(
    async (nextPageVal = currentPage, nextPctVal = progressPercent, nextLocVal = currentLocation) => {
      saveLocalProgress(ebookId, {
        currentLocation: nextLocVal,
        currentPage: nextPageVal,
        totalPages,
        progressPercent: nextPctVal,
      });

      if (!user) {
        setSyncStatus('Saved locally');
        return;
      }

      const now = Date.now();
      const deltaSeconds = Math.max(0, Math.round((now - sessionTimerRef.current) / 1000));
      sessionTimerRef.current = now;
      setSyncStatus('Syncing...');

      try {
        const res = await readerService.syncReadingProgress(ebookId, {
          currentLocation: nextLocVal,
          currentPage: nextPageVal,
          totalPages,
          progressPercent: nextPctVal,
          deltaSeconds,
          clientTimestamp: new Date().toISOString(),
          expectedVersion: syncVersion,
        });
        if (res.data?.progress?.version) {
          setSyncVersion(res.data.progress.version);
        }
        setSyncStatus(res.data?.conflict ? 'Newer server progress kept' : 'Synced');
      } catch {
        setSyncStatus('Saved locally (sync pending)');
      }
    },
    [ebookId, user, currentPage, totalPages, progressPercent, currentLocation, syncVersion]
  );

  const scheduleSync = useCallback(() => {
    if (syncDebounceRef.current) clearTimeout(syncDebounceRef.current);
    syncDebounceRef.current = setTimeout(() => {
      syncProgressNow();
    }, 800);
  }, [syncProgressNow]);

  const goPrev = useCallback(async () => {
    if (activeFormat === 'pdf') {
      const next = Math.max(1, currentPage - 1);
      await renderPdfPage(next);
      syncProgressNow(next, Number(((next / totalPages) * 100).toFixed(2)), `page:${next}`);
    } else if (epubRenditionRef.current && renditionReadyRef.current) {
      await epubRenditionRef.current.prev().catch(() => {});
      scheduleSync();
    }
  }, [activeFormat, currentPage, totalPages, renderPdfPage, syncProgressNow, scheduleSync]);

  const goNext = useCallback(async () => {
    if (activeFormat === 'pdf') {
      const next = Math.min(totalPages, currentPage + 1);
      await renderPdfPage(next);
      syncProgressNow(next, Number(((next / totalPages) * 100).toFixed(2)), `page:${next}`);
    } else if (epubRenditionRef.current && renditionReadyRef.current) {
      await epubRenditionRef.current.next().catch(() => {});
      scheduleSync();
    }
  }, [activeFormat, currentPage, totalPages, renderPdfPage, syncProgressNow, scheduleSync]);

  const handleBookmark = useCallback(async () => {
    const bm = await readerService.addBookmark(ebookId, {
      location: currentLocation || `page:${currentPage}`,
      pageNumber: currentPage,
      label: `Page ${currentPage}`,
    });
    setSession((prev) => ({ ...prev, bookmarks: [bm, ...(prev.bookmarks || [])] }));
  }, [ebookId, currentLocation, currentPage]);

  const updatePref = useCallback(async (patch) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveLocalReaderPrefs(next);
      if (user) {
        readerService.saveReaderPreferences(next).catch(() => {});
      }
      return next;
    });
  }, [user]);

  // Complete Keyboard Controls
  useEffect(() => {
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
      const lower = e.key.toLowerCase();
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || lower === 'j') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || lower === 'k') {
        e.preventDefault();
        goPrev();
      } else if (lower === 'b' && user) {
        handleBookmark();
      } else if (lower === 't') {
        setDrawer((d) => (d === 'toc' ? null : 'toc'));
      } else if (lower === 's') {
        setDrawer((d) => (d === 'settings' ? null : 'settings'));
      } else if (lower === 'f') {
        if (!document.fullscreenElement && readerRootRef.current) {
          readerRootRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
        } else if (document.fullscreenElement) {
          document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
        }
      } else if (e.key === '+' || e.key === '=') {
        updatePref({ fontSize: Math.min(30, Number(prefs.fontSize) + 2) });
      } else if (e.key === '-') {
        updatePref({ fontSize: Math.max(12, Number(prefs.fontSize) - 2) });
      } else if (e.key === '?') {
        setShortcutsOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setDrawer(null);
        setShortcutsOpen(false);
        if (document.fullscreenElement) {
          document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, handleBookmark, user, prefs.fontSize, updatePref]);

  const handleToggleFullscreen = async () => {
    if (!document.fullscreenElement && readerRootRef.current) {
      await readerRootRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Search inside book
  const handleBookSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchingBook(true);
    const matches = [];
    const term = searchQuery.trim().toLowerCase();

    try {
      if (activeFormat === 'pdf' && pdfDocRef.current) {
        for (let i = 1; i <= pdfDocRef.current.numPages; i += 1) {
          const p = await pdfDocRef.current.getPage(i);
          const tc = await p.getTextContent();
          const text = tc.items.map((it) => it.str).join(' ');
          const idx = text.toLowerCase().indexOf(term);
          if (idx !== -1) {
            matches.push({
              page: i,
              excerpt: text.slice(Math.max(0, idx - 40), idx + 100),
            });
          }
        }
      } else if (epubBookRef.current) {
        const spineItems = epubBookRef.current.spine?.spineItems || [];
        for (const item of spineItems) {
          await item.load(epubBookRef.current.load.bind(epubBookRef.current));
          const results = item.find(searchQuery.trim());
          for (const r of results) {
            matches.push({ cfi: r.cfi, excerpt: r.excerpt });
          }
          item.unload();
        }
      }
      setSearchResults(matches);
    } finally {
      setSearchingBook(false);
    }
  };

  // Text-to-Speech Controls
  const handleTtsPlay = () => {
    if (!speechSupported) return;
    if (ttsState === 'paused') {
      window.speechSynthesis.resume();
      setTtsState('playing');
      return;
    }
    window.speechSynthesis.cancel();
    const spokenText = pageText || `${session?.book?.title}. No extractable text on current view.`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = Number(prefs.ttsRate || 1.0);
    utterance.onend = () => setTtsState('idle');
    window.speechSynthesis.speak(utterance);
    setTtsState('playing');
  };

  const handleTtsPause = () => {
    if (!speechSupported) return;
    window.speechSynthesis.pause();
    setTtsState('paused');
  };

  const handleTtsStop = () => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setTtsState('idle');
  };

  const handleSaveAnnotation = async (e) => {
    e.preventDefault();
    const ann = await readerService.addAnnotation(ebookId, {
      locationStart: currentLocation || `page:${currentPage}`,
      highlightedText: noteForm.highlightedText || `Page ${currentPage}`,
      note: noteForm.note,
      color: noteForm.color,
      visibility: noteForm.visibility,
    });
    setSession((prev) => ({ ...prev, annotations: [ann, ...(prev.annotations || [])] }));
    setNoteForm({ highlightedText: '', note: '', color: 'yellow', visibility: 'private' });
  };

  const handleCreateShare = async (e) => {
    e.preventDefault();
    const res = await readerService.createBookShare(ebookId, shareForm);
    setCreatedShareUrl(`${window.location.origin}${res.sharePath}`);
  };

  const handleNativeShare = async () => {
    if (navigator.share && createdShareUrl) {
      await navigator.share({
        title: session?.book?.title,
        text: `Read my shared notes for ${session?.book?.title} on KitabGhar`,
        url: createdShareUrl,
      }).catch(() => {});
    }
  };

  const handlePostDiscussion = async (e) => {
    e.preventDefault();
    if (!discussionMsg.trim()) return;
    await readerService.postBookDiscussion(ebookId, {
      message: discussionMsg.trim(),
      locationRef: currentLocation || `page:${currentPage}`,
    });
    setDiscussionMsg('');
    setDiscussions(await readerService.fetchBookDiscussions(ebookId));
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-ink-muted">Opening reader...</div>;
  }

  if (error || !session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-editorial text-2xl font-bold">Unable to Open Reader</h1>
        <p className="text-sm text-rose-600">{error}</p>
        <Link to="/dashboard/library" className="inline-block rounded-full bg-ink px-5 py-2 text-sm text-paper">
          Return to My Library
        </Link>
      </div>
    );
  }

  const themeClass = READER_THEMES[prefs.theme] || READER_THEMES.light;
  const widthClass = WIDTH_CLASSES[prefs.readingWidth] || WIDTH_CLASSES.medium;
  const fontClass =
    prefs.fontFamily === 'dyslexic'
      ? 'font-dyslexic'
      : prefs.fontFamily === 'sans'
        ? 'font-sans'
        : 'font-reading';

  return (
    <div ref={readerRootRef} className={`flex min-h-screen flex-col ${themeClass}`}>
      {/* Top Distraction-Free Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-current/15 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link to="/dashboard/library" aria-label="Exit reader" className="rounded-full p-1.5 hover:bg-current/10">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="font-editorial text-lg font-medium leading-tight">{session.book.title}</h1>
            <p className="text-xs opacity-70 tabular-nums">
              {session.book.author?.penName} • {syncStatus} • {progressPercent.toFixed(0)}%
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Format Switcher */}
          {(session.book.availableFormats || []).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setActiveFormat(fmt)}
              className={`rounded-full px-3 py-1 text-xs font-medium uppercase ${
                activeFormat === fmt ? 'bg-accent text-white' : 'border border-current/20 opacity-80'
              }`}
            >
              {fmt}
            </button>
          ))}

          {/* TTS Controls */}
          {speechSupported ? (
            <div className="flex items-center gap-1 rounded-lg border border-current/20 px-2 py-1">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              {ttsState === 'playing' ? (
                <button type="button" onClick={handleTtsPause} aria-label="Pause speech" className="p-0.5">
                  <Pause className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button type="button" onClick={handleTtsPlay} aria-label="Play speech" className="p-0.5">
                  <Play className="h-3.5 w-3.5" />
                </button>
              )}
              {ttsState !== 'idle' ? (
                <button type="button" onClick={handleTtsStop} aria-label="Stop speech" className="p-0.5">
                  <Square className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <select
                aria-label="Speech playback speed"
                value={prefs.ttsRate}
                onChange={(e) => updatePref({ ttsRate: Number(e.target.value) })}
                className="bg-transparent text-xs focus:outline-none"
              >
                {[0.75, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                  <option key={rate} value={rate} className="text-black">{rate}x</option>
                ))}
              </select>
            </div>
          ) : (
            <span className="text-xs opacity-60">TTS unavailable</span>
          )}

          <button type="button" onClick={() => setDrawer(drawer === 'toc' ? null : 'toc')} aria-label="Table of contents" className="rounded-lg p-2 hover:bg-current/10">
            <List className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setDrawer(drawer === 'search' ? null : 'search')} aria-label="Search in book" className="rounded-lg p-2 hover:bg-current/10">
            <Search className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setDrawer(drawer === 'bookmarks' ? null : 'bookmarks')} aria-label="Bookmarks" className="rounded-lg p-2 hover:bg-current/10">
            <Bookmark className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setDrawer(drawer === 'annotations' ? null : 'annotations')} aria-label="Highlights and notes" className="rounded-lg p-2 hover:bg-current/10">
            <Highlighter className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setDrawer(drawer === 'settings' ? null : 'settings')} aria-label="Reader customization" className="rounded-lg p-2 hover:bg-current/10">
            <Settings className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setShareModalOpen(true)} aria-label="Share book notes" className="rounded-lg p-2 hover:bg-current/10">
            <Share2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setShortcutsOpen(true)} aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)" className="rounded-lg p-2 hover:bg-current/10">
            <Keyboard className="h-4 w-4" />
          </button>
          <button type="button" onClick={handleToggleFullscreen} aria-label="Toggle fullscreen" className="rounded-lg p-2 hover:bg-current/10">
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Reader Stage + Drawer */}
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto px-4 py-6">
          <div className={`mx-auto ${widthClass} ${fontClass} space-y-4`} style={{ fontSize: `${prefs.fontSize}px`, lineHeight: prefs.lineHeight }}>
            {/* Reading Status Quick Selector */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span>Shelf:</span>
                <select
                  value={session.shelfStatus}
                  onChange={async (e) => {
                    const updated = await readerService.updateShelfStatus(ebookId, e.target.value);
                    setSession((p) => ({ ...p, shelfStatus: updated.readingStatus }));
                  }}
                  className="rounded border border-current/20 bg-transparent px-2 py-1"
                >
                  <option value="want_to_read" className="text-black">Want to Read</option>
                  <option value="currently_reading" className="text-black">Currently Reading</option>
                  <option value="completed" className="text-black">Completed</option>
                </select>
                {activeFormat === 'pdf' ? (
                  <div className="flex items-center gap-1 rounded border border-current/20 px-1.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => setPdfZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
                      aria-label="Zoom out PDF"
                      className="px-1.5 hover:text-accent"
                    >
                      −
                    </button>
                    <span className="tabular-nums px-1">{Math.round(pdfZoom * 100)}%</span>
                    <button
                      type="button"
                      onClick={() => setPdfZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
                      aria-label="Zoom in PDF"
                      className="px-1.5 hover:text-accent"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => setPdfZoom(1.0)}
                      aria-label="Fit PDF width"
                      className="px-1.5 text-[11px] opacity-75 hover:opacity-100"
                    >
                      Fit
                    </button>
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={handleBookmark}
                className="inline-flex items-center gap-1.5 rounded-full border border-current/25 bg-transparent px-3 py-1.5 text-xs font-medium text-inherit transition hover:bg-current/10"
              >
                <Bookmark className="h-3.5 w-3.5" /> Bookmark Page {currentPage}
              </button>
            </div>

            {mobiNotice ? (
              <div className="rounded-xl border border-amber-400/50 bg-amber-50 p-6 text-sm text-amber-900">
                <p className="font-semibold">MOBI Online Rendering Requires Conversion Adapter</p>
                <p className="mt-1">{mobiNotice}</p>
                <a
                  href={`${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/books/${ebookId}/download/mobi`}
                  className="mt-4 inline-block rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white"
                >
                  Download Authorized MOBI File
                </a>
              </div>
            ) : activeFormat === 'pdf' ? (
              <div className="flex flex-col items-center space-y-4">
                <canvas ref={pdfCanvasRef} className="max-w-full rounded-lg border border-current/15 shadow-lg" />
              </div>
            ) : (
              <div ref={epubMountRef} className="min-h-[600px] w-full rounded-lg border border-current/15" />
            )}
          </div>
        </main>

        {/* Contextual Side Drawer */}
        {drawer ? (
          <aside className="w-80 shrink-0 overflow-y-auto border-l border-current/15 p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-current/15 pb-2">
              <h2 className="font-editorial text-lg font-bold capitalize">{drawer}</h2>
              <button type="button" onClick={() => setDrawer(null)} className="text-xs opacity-70">Close</button>
            </div>

            {drawer === 'toc' ? (
              <ul className="space-y-2 text-sm">
                {toc.length === 0 ? <li className="text-xs opacity-70">No embedded chapter outline found.</li> : null}
                {toc.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (item.href && epubRenditionRef.current) epubRenditionRef.current.display(item.href);
                      }}
                      className="text-left hover:text-accent"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : drawer === 'search' ? (
              <div className="space-y-3">
                <form onSubmit={handleBookSearch} className="flex gap-2">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search inside book..."
                    className="flex-1 rounded border border-current/25 bg-transparent px-2.5 py-1.5 text-sm"
                  />
                  <Button type="submit" size="sm" disabled={searchingBook}>Go</Button>
                </form>
                <div className="space-y-2 text-xs">
                  {searchResults.map((r, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        if (r.page) renderPdfPage(r.page);
                        else if (r.cfi && epubRenditionRef.current) epubRenditionRef.current.display(r.cfi);
                      }}
                      className="block w-full rounded border border-current/15 p-2 text-left hover:border-accent"
                    >
                      {r.page ? <strong>Page {r.page}: </strong> : null}
                      <span>...{r.excerpt}...</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : drawer === 'bookmarks' ? (
              <div className="space-y-2 text-sm">
                {(session.bookmarks || []).map((bm) => (
                  <div key={bm.id} className="flex items-center justify-between rounded border border-current/15 p-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (bm.pageNumber && activeFormat === 'pdf') renderPdfPage(bm.pageNumber);
                        else if (bm.location && epubRenditionRef.current) epubRenditionRef.current.display(bm.location);
                      }}
                      className="text-left font-medium hover:text-accent"
                    >
                      {bm.label}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await readerService.deleteBookmark(bm.id);
                        setSession((p) => ({ ...p, bookmarks: p.bookmarks.filter((b) => b.id !== bm.id) }));
                      }}
                      className="text-xs text-rose-500"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            ) : drawer === 'annotations' ? (
              <div className="space-y-4">
                <form onSubmit={handleSaveAnnotation} className="space-y-2 text-xs">
                  <input
                    type="text"
                    placeholder="Highlighted passage"
                    value={noteForm.highlightedText}
                    onChange={(e) => setNoteForm((p) => ({ ...p, highlightedText: e.target.value }))}
                    className="w-full rounded border border-current/25 bg-transparent px-2.5 py-1.5"
                  />
                  <textarea
                    rows="3"
                    required
                    placeholder="Personal note..."
                    value={noteForm.note}
                    onChange={(e) => setNoteForm((p) => ({ ...p, note: e.target.value }))}
                    className="w-full rounded border border-current/25 bg-transparent px-2.5 py-1.5"
                  />
                  <div className="flex gap-2">
                    <select
                      value={noteForm.color}
                      onChange={(e) => setNoteForm((p) => ({ ...p, color: e.target.value }))}
                      className="flex-1 rounded border border-current/25 bg-transparent px-2 py-1"
                    >
                      <option value="yellow" className="text-black">Yellow</option>
                      <option value="plum" className="text-black">Purple</option>
                      <option value="emerald" className="text-black">Green</option>
                    </select>
                    <select
                      value={noteForm.visibility}
                      onChange={(e) => setNoteForm((p) => ({ ...p, visibility: e.target.value }))}
                      className="flex-1 rounded border border-current/25 bg-transparent px-2 py-1"
                    >
                      <option value="private" className="text-black">Private</option>
                      <option value="shared_link" className="text-black">Shared Link</option>
                      <option value="public" className="text-black">Public</option>
                    </select>
                  </div>
                  <Button type="submit" size="sm" className="w-full">Save Note</Button>
                </form>

                <div className="space-y-2 text-xs">
                  {(session.annotations || []).map((a) => (
                    <div key={a.id} className="rounded border border-current/15 p-2.5 space-y-1">
                      <div className="flex justify-between">
                        <Badge tone="plum">{a.visibility}</Badge>
                        <button
                          type="button"
                          onClick={async () => {
                            await readerService.deleteAnnotation(a.id);
                            setSession((p) => ({ ...p, annotations: p.annotations.filter((x) => x.id !== a.id) }));
                          }}
                          className="text-rose-500"
                        >
                          Remove
                        </button>
                      </div>
                      {a.highlightedText ? <p className="italic opacity-80">&ldquo;{a.highlightedText}&rdquo;</p> : null}
                      <p>{a.note}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-current/15 pt-3 space-y-2">
                  <h3 className="text-xs font-bold uppercase">Shared Discussions</h3>
                  <div className="space-y-2 max-h-40 overflow-y-auto text-xs">
                    {discussions.map((d) => (
                      <div key={d.id} className="rounded border border-current/15 p-2">
                        <p className="font-semibold">{d.author?.profile?.firstName || 'Reader'}</p>
                        <p>{d.message}</p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handlePostDiscussion} className="flex gap-1.5">
                    <input
                      type="text"
                      value={discussionMsg}
                      onChange={(e) => setDiscussionMsg(e.target.value)}
                      placeholder="Join discussion..."
                      className="flex-1 rounded border border-current/25 bg-transparent px-2 py-1 text-xs"
                    />
                    <Button type="submit" size="sm">Post</Button>
                  </form>
                </div>
              </div>
            ) : drawer === 'settings' ? (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Theme</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['light', 'dark', 'sepia', 'high-contrast'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updatePref({ theme: t })}
                        className={`rounded border px-2 py-1.5 capitalize ${
                          prefs.theme === t ? 'border-accent bg-accent text-white' : 'border-current/20'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Font Size ({prefs.fontSize}px)</label>
                  <input
                    type="range"
                    min="12"
                    max="28"
                    value={prefs.fontSize}
                    onChange={(e) => updatePref({ fontSize: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Font Family</label>
                  <select
                    value={prefs.fontFamily}
                    onChange={(e) => updatePref({ fontFamily: e.target.value })}
                    className="w-full rounded border border-current/25 bg-transparent px-2 py-1.5"
                  >
                    <option value="serif" className="text-black">Editorial Serif</option>
                    <option value="sans" className="text-black">Clean Sans</option>
                    <option value="dyslexic" className="text-black">Dyslexia-Friendly</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Line Spacing ({prefs.lineHeight})</label>
                  <input
                    type="range"
                    min="1.2"
                    max="2.2"
                    step="0.1"
                    value={prefs.lineHeight}
                    onChange={(e) => updatePref({ lineHeight: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Reading Width</label>
                  <select
                    value={prefs.readingWidth}
                    onChange={(e) => updatePref({ readingWidth: e.target.value })}
                    className="w-full rounded border border-current/25 bg-transparent px-2 py-1.5"
                  >
                    <option value="narrow" className="text-black">Narrow</option>
                    <option value="medium" className="text-black">Medium</option>
                    <option value="wide" className="text-black">Wide</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Page Layout</label>
                  <select
                    value={prefs.pageLayout}
                    onChange={(e) => updatePref({ pageLayout: e.target.value })}
                    className="w-full rounded border border-current/25 bg-transparent px-2 py-1.5"
                  >
                    <option value="paginated" className="text-black">Paginated</option>
                    <option value="scrolled" className="text-black">Scrolled</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(prefs.reducedMotion)}
                    onChange={(e) => updatePref({ reducedMotion: e.target.checked })}
                  />
                  <span>Reduced motion transitions</span>
                </label>
              </div>
            ) : null}
          </aside>
        ) : null}
      </div>

      {/* Bottom Navigation Bar */}
      <footer className="flex items-center justify-between border-t border-current/15 px-4 py-2.5 text-xs">
        <button
          type="button"
          onClick={goPrev}
          className="inline-flex items-center gap-1 rounded-full border border-current/25 bg-transparent px-3.5 py-1.5 text-xs font-medium text-inherit transition hover:bg-current/10"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>
        <span className="tabular-nums">
          {chapterInfo ? `${chapterInfo} • ` : ''}Page {currentPage} of {totalPages} ({progressPercent.toFixed(0)}%)
        </span>
        <button
          type="button"
          onClick={goNext}
          className="inline-flex items-center gap-1 rounded-full border border-current/25 bg-transparent px-3.5 py-1.5 text-xs font-medium text-inherit transition hover:bg-current/10"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </footer>

      {/* Keyboard Shortcuts Modal */}
      <Modal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} title="Reader Keyboard Shortcuts">
        <div className="grid grid-cols-2 gap-2.5 text-xs text-ink">
          <div className="flex justify-between rounded-lg border border-paper-border px-3 py-2"><span>Next page</span><kbd className="font-mono font-semibold">→ / PgDn / J</kbd></div>
          <div className="flex justify-between rounded-lg border border-paper-border px-3 py-2"><span>Previous page</span><kbd className="font-mono font-semibold">← / PgUp / K</kbd></div>
          <div className="flex justify-between rounded-lg border border-paper-border px-3 py-2"><span>Table of contents</span><kbd className="font-mono font-semibold">T</kbd></div>
          <div className="flex justify-between rounded-lg border border-paper-border px-3 py-2"><span>Reader settings</span><kbd className="font-mono font-semibold">S</kbd></div>
          <div className="flex justify-between rounded-lg border border-paper-border px-3 py-2"><span>Add bookmark</span><kbd className="font-mono font-semibold">B</kbd></div>
          <div className="flex justify-between rounded-lg border border-paper-border px-3 py-2"><span>Toggle fullscreen</span><kbd className="font-mono font-semibold">F</kbd></div>
          <div className="flex justify-between rounded-lg border border-paper-border px-3 py-2"><span>Font size + / −</span><kbd className="font-mono font-semibold">+ / −</kbd></div>
          <div className="flex justify-between rounded-lg border border-paper-border px-3 py-2"><span>Close panels</span><kbd className="font-mono font-semibold">Esc</kbd></div>
        </div>
      </Modal>

      {/* Secure Share Modal */}
      <Modal open={shareModalOpen} onClose={() => setShareModalOpen(false)} title="Share Book & Collaborative Notes">
        <form onSubmit={handleCreateShare} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold uppercase text-ink-muted">Permission</label>
            <select
              value={shareForm.permission}
              onChange={(e) => setShareForm((p) => ({ ...p, permission: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-paper-border bg-surface px-3 py-2 text-ink"
            >
              <option value="read_only">View Metadata Only</option>
              <option value="read_notes">Read Shared Annotations &amp; Discussions</option>
              <option value="collaborate">Collaborate (Read Notes + Post Discussion)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-ink-muted">Expires In (Hours)</label>
            <input
              type="number"
              min="1"
              max="720"
              value={shareForm.expiresInHours}
              onChange={(e) => setShareForm((p) => ({ ...p, expiresInHours: Number(e.target.value) }))}
              className="mt-1 w-full rounded-lg border border-paper-border bg-surface px-3 py-2 text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-ink-muted">Restrict to User Email (Optional)</label>
            <input
              type="email"
              value={shareForm.recipientEmail}
              onChange={(e) => setShareForm((p) => ({ ...p, recipientEmail: e.target.value }))}
              placeholder="Leave blank for any recipient with link"
              className="mt-1 w-full rounded-lg border border-paper-border bg-surface px-3 py-2 text-ink"
            />
          </div>
          <Button type="submit">Generate Expiring Share Link</Button>

          {createdShareUrl ? (
            <div className="rounded-xl border border-accent/40 bg-accent-soft p-3 text-xs text-ink space-y-2">
              <p className="break-all font-mono">{createdShareUrl}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => navigator.clipboard?.writeText(createdShareUrl)}>
                  Copy Link
                </Button>
                {navigator.share ? (
                  <Button size="sm" onClick={handleNativeShare}>Social / Device Share</Button>
                ) : null}
              </div>
            </div>
          ) : null}
        </form>
      </Modal>
    </div>
  );
}

export default BookReaderPage;
