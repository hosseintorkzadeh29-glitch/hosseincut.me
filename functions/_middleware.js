// Redirect www.hosseincut.me -> hosseincut.me (permanent), keep path and query.
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname === 'www.hosseincut.me') {
    url.hostname = 'hosseincut.me';
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
