const API = "https://api.github.com";

function assertName(value, label) {
  const name = typeof value === "string" ? value.trim() : "";
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(name)) throw new Error(`${label} must use letters, numbers, dots, hyphens, or underscores.`);
  return name;
}

async function githubFetch(token, path, init = {}) {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(init.headers ?? {})
    }
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const message = body?.message ?? `GitHub request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return body;
}

function contentsPath(filePath) {
  return filePath.split("/").map(encodeURIComponent).join("/");
}

async function existingSha(token, owner, repo, filePath) {
  try {
    const body = await githubFetch(token, `/repos/${owner}/${repo}/contents/${contentsPath(filePath)}`);
    return body.sha;
  } catch (error) {
    if (error?.status === 404) return null;
    throw error;
  }
}

async function putFile(token, owner, repo, filePath, content, message, sha) {
  await githubFetch(token, `/repos/${owner}/${repo}/contents/${contentsPath(filePath)}`, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: Buffer.from(content, "utf8").toString("base64"),
      ...(sha ? { sha } : {})
    })
  });
}

export async function pushExportToGitHub(input) {
  const token = typeof input?.token === "string" ? input.token.trim() : "";
  if (!token) throw new Error("Enter a GitHub personal access token.");
  const owner = assertName(input?.owner, "Owner");
  const repo = assertName(input?.repo, "Repository");
  const files = input?.files;
  if (!files || typeof files !== "object" || Array.isArray(files)) throw new Error("Export files are required.");
  const paths = Object.keys(files).filter(path => typeof files[path] === "string");
  if (paths.length === 0) throw new Error("There are no files to export.");

  const user = await githubFetch(token, "/user");
  if (input?.create) {
    if (user.login.toLowerCase() !== owner.toLowerCase()) {
      throw new Error("New repositories can only be created under the authenticated GitHub account.");
    }
    await githubFetch(token, "/user/repos", {
      method: "POST",
      body: JSON.stringify({
        name: repo,
        private: input?.isPrivate === true,
        auto_init: false
      })
    });
  }

  await githubFetch(token, `/repos/${owner}/${repo}`);
  const message = `Add DESIGNOSAURUS page export (${new Date().toISOString()})`;
  for (const filePath of paths.sort()) {
    const sha = await existingSha(token, owner, repo, filePath);
    await putFile(token, owner, repo, filePath, files[filePath], message, sha);
  }

  const repository = await githubFetch(token, `/repos/${owner}/${repo}`);
  return { url: repository.html_url, owner, repo };
}