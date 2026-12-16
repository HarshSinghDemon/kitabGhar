import models from '../models/index.js';

export async function subscribeNewsletter(email) {
  const normalized = email.trim().toLowerCase();
  const [subscriber, created] = await models.NewsletterSubscriber.findOrCreate({
    where: { email: normalized },
    defaults: { email: normalized, status: 'subscribed' },
  });

  if (!created && subscriber.status !== 'subscribed') {
    await subscriber.update({ status: 'subscribed' });
  }

  return {
    email: subscriber.email,
    status: subscriber.status,
    alreadySubscribed: !created,
  };
}

export async function submitContactMessage({ name, email, subject, message }) {
  return models.ContactMessage.create({
    name,
    email: email.trim().toLowerCase(),
    subject,
    message,
    status: 'new',
  });
}
