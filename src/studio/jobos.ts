export function receiveResume(
  accept: (pdf: ArrayBuffer, filename: string) => void,
  fail: (message: string) => void,
) {
  const params = new URLSearchParams(location.hash.slice(1));
  const origin = params.get("jobos");
  const id = params.get("id");
  const sender = window.opener;
  const hosted = location.origin === "https://resume.ikr.one" ? "https://jobs.ikr.one" : "";
  const allowed = (import.meta.env.VITE_JOBOS_ORIGINS ?? hosted).split(",").map((s: string) => s.trim());
  function release() {
    history.replaceState(history.state, "", location.pathname + location.search);
    window.opener = null;
  }
  if (!sender || !origin || !allowed.includes(origin) || !id || !/^[a-f0-9-]{36}$/.test(id)) {
    release();
    fail("Could not verify JobOS. Upload your PDF here instead.");
    return;
  }
  const timeout = window.setTimeout(() => {
    stop();
    release();
    fail("JobOS transfer timed out. Upload your PDF here or retry from JobOS.");
  }, 30000);
  function stop() {
    clearTimeout(timeout);
    window.removeEventListener("message", receive);
  }
  function receive(event: MessageEvent) {
    if (event.source !== sender || event.origin !== origin || event.data?.id !== id || event.data.type !== "jobos:pdf") return;
    stop();
    const { pdf, filename } = event.data;
    if (!(pdf instanceof ArrayBuffer) || pdf.byteLength > 8388608 ||
        new TextDecoder().decode(pdf.slice(0, 5)) !== "%PDF-") {
      release();
      fail("Invalid PDF from JobOS. Upload a PDF up to 8 MB.");
      return;
    }
    sender.postMessage({ type: "prosume:received", id }, event.origin);
    release();
    accept(pdf, typeof filename === "string" ? filename : "candidate-resume.pdf");
  }
  window.addEventListener("message", receive);
  sender.postMessage({ type: "prosume:ready", id }, origin);
  return stop;
}
