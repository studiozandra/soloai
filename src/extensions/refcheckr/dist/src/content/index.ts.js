const VIBECODE_DOMAINS = [
  "localhost:5174",
  "app.lupinlearn.com",
  "www.besmartonsocial.com"
];
if (VIBECODE_DOMAINS.some((domain) => window.location.host.includes(domain))) {
  console.log("[RefCheckr] Identity capture active on Vibecode app.");
  chrome.runtime.sendMessage({
    type: "PAGE_ORIGIN",
    origin: window.location.origin
  });
  checkSession();
  setInterval(checkSession, 3e4);
}
async function checkSession() {
  try {
    const response = await fetch(`${window.location.origin}/api/auth/get-session`, {
      credentials: "include"
    });
    if (response.ok) {
      const data = await response.json();
      const user = data?.user || data?.data && data.data.user;
      if (user?.email) {
        console.log("[RefCheckr] User identified on Vibecode:", user.email);
        chrome.runtime.sendMessage({
          type: "IDENTIFY_USER",
          email: user.email
        });
      }
    }
  } catch (e) {
  }
}
