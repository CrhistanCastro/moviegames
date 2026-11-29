import { loadHeaderFooter } from "./utils.mjs";

loadHeaderFooter();

const getString = window.location.search;
const params = new URLSearchParams(getString);

document.querySelector("#feedbacks").innerHTML = `
<p><strong>Full Name:</strong> ${params.get("fName")}</p>
<p><strong>Email:</strong> ${params.get("email")}</p>
<p><strong>Questions or Suggestions:</strong> ${params.get("feedback")}</p>
`;