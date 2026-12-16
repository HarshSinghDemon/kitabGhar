import { Outlet } from 'react-router-dom';
import LayoutShell from '../../components/LayoutShell.jsx';

export function CustomerShell() {
  return (
    <LayoutShell>
      <div className="px-5 pb-10 sm:px-10 lg:px-12">
        <Outlet />
      </div>
    </LayoutShell>
  );
}

export default CustomerShell;
