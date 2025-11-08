(function() {
  'use strict';

  // Create editor container
  const editorHTML = `
    <style>
      #webflow-live-editor {
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 600px;
        height: 500px;
        background: #1e1e1e;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        z-index: 999999;
        display: flex;
        flex-direction: column;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        overflow: hidden;
        resize: both;
        min-width: 400px;
        min-height: 300px;
      }

      #webflow-live-editor.minimized {
        height: 50px;
        resize: none;
      }

      #webflow-editor-header {
        background: #2d2d2d;
        padding: 12px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: move;
        border-bottom: 1px solid #3d3d3d;
        user-select: none;
      }

      #webflow-editor-title {
        color: #fff;
        font-size: 14px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      #webflow-editor-controls {
        display: flex;
        gap: 8px;
      }

      #webflow-editor-controls button {
        background: #3d3d3d;
        border: none;
        color: #fff;
        padding: 6px 12px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 12px;
        transition: background 0.2s;
      }

      #webflow-editor-controls button:hover {
        background: #4d4d4d;
      }

      #webflow-editor-tabs {
        display: flex;
        background: #252525;
        border-bottom: 1px solid #3d3d3d;
      }

      #webflow-live-editor.minimized #webflow-editor-tabs {
        display: none;
      }

      .editor-tab {
        padding: 10px 20px;
        background: transparent;
        border: none;
        color: #888;
        cursor: pointer;
        font-size: 13px;
        border-bottom: 2px solid transparent;
        transition: all 0.2s;
      }

      .editor-tab:hover {
        color: #fff;
        background: #2d2d2d;
      }

      .editor-tab.active {
        color: #fff;
        border-bottom-color: #007acc;
      }

      #webflow-editor-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }

      #webflow-live-editor.minimized #webflow-editor-content {
        display: none;
      }

      .editor-pane {
        display: none;
        flex: 1;
        overflow: hidden;
      }

      .editor-pane.active {
        display: flex;
        flex-direction: column;
      }

      .editor-textarea {
        flex: 1;
        background: #1e1e1e;
        color: #d4d4d4;
        border: none;
        padding: 16px;
        font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
        font-size: 13px;
        line-height: 1.6;
        resize: none;
        outline: none;
      }

      .editor-textarea::selection {
        background: #264f78;
      }

      #webflow-editor-preview {
        background: #fff;
        padding: 20px;
        overflow: auto;
        border-top: 1px solid #3d3d3d;
      }

      #webflow-editor-toggle {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #007acc;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(0,122,204,0.4);
        z-index: 999998;
        display: none;
        transition: all 0.2s;
      }

      #webflow-editor-toggle:hover {
        background: #0098ff;
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(0,122,204,0.5);
      }

      #webflow-editor-toggle.visible {
        display: block;
      }

      @media (max-width: 768px) {
        #webflow-live-editor {
          width: calc(100vw - 40px);
          height: calc(100vh - 40px);
          max-width: none;
          max-height: none;
        }
      }
    </style>

    <div id="webflow-live-editor">
      <div id="webflow-editor-header">
        <div id="webflow-editor-title">
          <span>⚡</span> Live Editor
        </div>
        <div id="webflow-editor-controls">
          <button id="editor-clear">Clear</button>
          <button id="editor-minimize">−</button>
          <button id="editor-close">×</button>
        </div>
      </div>

      <div id="webflow-editor-tabs">
        <button class="editor-tab active" data-tab="html">HTML</button>
        <button class="editor-tab" data-tab="css">CSS</button>
        <button class="editor-tab" data-tab="preview">Preview</button>
      </div>

      <div id="webflow-editor-content">
        <div class="editor-pane active" data-pane="html">
          <textarea class="editor-textarea" id="html-input" placeholder="Write your HTML here..."><div class="demo">
  <h1>Hello Webflow! 👋</h1>
  <p>Start coding here...</p>
</div></textarea>
        </div>

        <div class="editor-pane" data-pane="css">
          <textarea class="editor-textarea" id="css-input" placeholder="Write your CSS here...">.demo {
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  color: white;
}

.demo h1 {
  margin: 0 0 10px 0;
  font-size: 32px;
}

.demo p {
  margin: 0;
  opacity: 0.9;
}</textarea>
        </div>

        <div class="editor-pane" data-pane="preview">
          <div id="webflow-editor-preview"></div>
        </div>
      </div>
    </div>

    <button id="webflow-editor-toggle">
      ⚡ Open Editor
    </button>
  `;

  // Inject editor into page
  const container = document.createElement('div');
  container.innerHTML = editorHTML;
  document.body.appendChild(container);

  // Get elements
  const editor = document.getElementById('webflow-live-editor');
  const header = document.getElementById('webflow-editor-header');
  const toggleBtn = document.getElementById('webflow-editor-toggle');
  const closeBtn = document.getElementById('editor-close');
  const minimizeBtn = document.getElementById('editor-minimize');
  const clearBtn = document.getElementById('editor-clear');
  const tabs = document.querySelectorAll('.editor-tab');
  const htmlInput = document.getElementById('html-input');
  const cssInput = document.getElementById('css-input');
  const preview = document.getElementById('webflow-editor-preview');

  // Load saved content from localStorage
  const savedHTML = localStorage.getItem('webflow-editor-html');
  const savedCSS = localStorage.getItem('webflow-editor-css');

  if (savedHTML) htmlInput.value = savedHTML;
  if (savedCSS) cssInput.value = savedCSS;

  // Tab switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.dataset.tab;

      // Update tabs
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Update panes
      document.querySelectorAll('.editor-pane').forEach(pane => {
        pane.classList.remove('active');
      });
      document.querySelector(`[data-pane="${targetTab}"]`).classList.add('active');

      // Update preview when preview tab is clicked
      if (targetTab === 'preview') {
        updatePreview();
      }
    });
  });

  // Update preview
  function updatePreview() {
    const html = htmlInput.value;
    const css = cssInput.value;

    preview.innerHTML = `
      <style>${css}</style>
      ${html}
    `;
  }

  // Auto-save on input
  htmlInput.addEventListener('input', () => {
    localStorage.setItem('webflow-editor-html', htmlInput.value);
    if (document.querySelector('[data-pane="preview"]').classList.contains('active')) {
      updatePreview();
    }
  });

  cssInput.addEventListener('input', () => {
    localStorage.setItem('webflow-editor-css', cssInput.value);
    if (document.querySelector('[data-pane="preview"]').classList.contains('active')) {
      updatePreview();
    }
  });

  // Clear button
  clearBtn.addEventListener('click', () => {
    if (confirm('Clear all code?')) {
      htmlInput.value = '';
      cssInput.value = '';
      localStorage.removeItem('webflow-editor-html');
      localStorage.removeItem('webflow-editor-css');
      updatePreview();
    }
  });

  // Minimize
  let isMinimized = false;
  minimizeBtn.addEventListener('click', () => {
    isMinimized = !isMinimized;
    editor.classList.toggle('minimized');
    minimizeBtn.textContent = isMinimized ? '+' : '−';
  });

  // Close/Open
  closeBtn.addEventListener('click', () => {
    editor.style.display = 'none';
    toggleBtn.classList.add('visible');
  });

  toggleBtn.addEventListener('click', () => {
    editor.style.display = 'flex';
    toggleBtn.classList.remove('visible');
  });

  // Dragging
  let isDragging = false;
  let currentX;
  let currentY;
  let initialX;
  let initialY;

  header.addEventListener('mousedown', (e) => {
    if (e.target.tagName === 'BUTTON') return;
    isDragging = true;
    initialX = e.clientX - editor.offsetLeft;
    initialY = e.clientY - editor.offsetTop;
    editor.style.transition = 'none';
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      e.preventDefault();
      currentX = e.clientX - initialX;
      currentY = e.clientY - initialY;

      editor.style.left = currentX + 'px';
      editor.style.top = currentY + 'px';
      editor.style.right = 'auto';
      editor.style.bottom = 'auto';
    }
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
    editor.style.transition = '';
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Shift + E to toggle editor
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'E') {
      e.preventDefault();
      if (editor.style.display === 'none') {
        toggleBtn.click();
      } else {
        closeBtn.click();
      }
    }
  });

  // Initial preview update
  updatePreview();

  console.log('⚡ Webflow Live Editor loaded! Press Ctrl+Shift+E to toggle.');
})();
