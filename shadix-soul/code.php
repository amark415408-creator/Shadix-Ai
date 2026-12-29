<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
$currentUser = require_auth();
$languages = ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Python', 'Java', 'XML', 'C', 'C++'];

$pageTitle = 'Code Assistant';
$activePage = 'code';
$isAppShell = true;
include __DIR__ . '/includes/header.php';
?>
<section class="page-head">
  <div>
    <h1>Code Assistant</h1>
    <p class="muted">Generate, explain, and debug code. Server-side code is never executed; HTML previews run in an isolated sandbox.</p>
  </div>
</section>

<div class="two-col-grid">
  <section class="glass-card">
    <form id="code-form" class="stack-form">
      <div class="inline-grid-2">
        <label>Language
          <select id="code-language">
            <?php foreach ($languages as $lang): ?>
              <option value="<?= e(strtolower($lang)) ?>"><?= e($lang) ?></option>
            <?php endforeach; ?>
          </select>
        </label>
        <label>Mode
          <select id="code-mode">
            <option value="generate">Generate</option>
            <option value="explain">Explain</option>
            <option value="debug">Debug</option>
          </select>
        </label>
      </div>
      <label>Prompt or Code Snippet
        <textarea id="code-prompt" rows="8" placeholder="Describe what to build, or paste code to explain/debug..." required></textarea>
      </label>
      <div class="btn-row">
        <button type="submit" class="btn btn-primary">Send to Assistant</button>
        <button type="button" id="code-preview-btn" class="btn btn-secondary">Preview HTML</button>
        <button type="button" id="code-download-btn" class="btn btn-ghost">Download</button>
      </div>
    </form>
  </section>

  <section class="glass-card">
    <div class="card-head">
      <h2>Output</h2>
      <button type="button" id="code-copy-btn" class="btn btn-ghost">Copy</button>
    </div>
    <pre class="code-output"><code id="code-result">Connect Ollama or an OpenAI-compatible provider in Admin Settings to generate AI responses. HTML snippets can be previewed locally in the sandbox below.</code></pre>
    <h3>Isolated HTML Sandbox</h3>
    <iframe id="code-sandbox" class="code-sandbox" title="Sandboxed HTML preview" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>
  </section>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
