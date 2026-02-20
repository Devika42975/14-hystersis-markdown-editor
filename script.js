// Markdown Editor Application
class MarkdownEditor {
    constructor() {
        this.initElements();
        this.setupEventListeners();
        this.loadContent();
        this.updatePreview();
    }

    initElements() {
        this.editor = document.getElementById('editor');
        this.preview = document.getElementById('preview');
        this.fileName = document.getElementById('fileName');
        this.themeToggle = document.getElementById('themeToggle');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.downloadModal = document.getElementById('downloadModal');
        this.closeModal = document.getElementById('closeModal');
        this.toast = document.getElementById('toast');
        this.editorPanel = document.getElementById('editorPanel');
        this.previewPanel = document.getElementById('previewPanel');
        this.splitViewBtn = document.querySelector('[data-action="split"]') || document.getElementById('splitViewBtn');
        this.previewOnlyBtn = document.getElementById('previewOnlyBtn');
        this.wordCount = document.getElementById('wordCount');
        this.charCount = document.getElementById('charCount');
        this.lineCount = document.getElementById('lineCount');
        this.readTime = document.getElementById('readTime');
    }

    setupEventListeners() {
        // Editor input
        this.editor.addEventListener('input', () => {
            this.updatePreview();
            this.updateStats();
            this.saveContent();
        });

        // Toolbar buttons
        document.querySelectorAll('.toolbar-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleToolbarClick(btn));
        });

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Download
        this.downloadBtn.addEventListener('click', () => this.showDownloadModal());
        this.closeModal.addEventListener('click', () => this.hideDownloadModal());

        // Clear
        this.clearBtn.addEventListener('click', () => this.clearContent());

        // File name
        this.fileName.addEventListener('blur', () => this.saveFileName());

        // View modes
        this.splitViewBtn.addEventListener('click', () => this.setSplitView());
        this.previewOnlyBtn.addEventListener('click', () => this.setPreviewOnly());

        // Download options
        document.getElementById('downloadMarkdown').addEventListener('click', () => this.downloadMarkdown());
        document.getElementById('downloadHTML').addEventListener('click', () => this.downloadHTML());
        document.getElementById('downloadPDF').addEventListener('click', () => this.downloadPDF());
        document.getElementById('downloadJSON').addEventListener('click', () => this.downloadJSON());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcut(e));

        // Close modal on outside click
        this.downloadModal.addEventListener('click', (e) => {
            if (e.target === this.downloadModal) {
                this.hideDownloadModal();
            }
        });
    }

    handleToolbarClick(btn) {
        const action = btn.dataset.action;
        const selectedText = this.editor.value.substring(
            this.editor.selectionStart,
            this.editor.selectionEnd
        );
        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        const before = this.editor.value.substring(0, start);
        const after = this.editor.value.substring(end);

        let newText = '';
        let cursorPos = start;

        switch(action) {
            case 'bold':
                newText = `**${selectedText || 'bold text'}**`;
                cursorPos = start + 2;
                break;
            case 'italic':
                newText = `*${selectedText || 'italic text'}*`;
                cursorPos = start + 1;
                break;
            case 'strikethrough':
                newText = `~~${selectedText || 'strikethrough text'}~~`;
                cursorPos = start + 2;
                break;
            case 'h1':
                newText = `\n# Heading 1\n`;
                cursorPos = start + 2;
                break;
            case 'h2':
                newText = `\n## Heading 2\n`;
                cursorPos = start + 3;
                break;
            case 'h3':
                newText = `\n### Heading 3\n`;
                cursorPos = start + 4;
                break;
            case 'ul':
                newText = `\n- Item 1\n- Item 2\n- Item 3\n`;
                cursorPos = start + 2;
                break;
            case 'ol':
                newText = `\n1. Item 1\n2. Item 2\n3. Item 3\n`;
                cursorPos = start + 2;
                break;
            case 'quote':
                newText = `\n> ${selectedText || 'Quote'}\n`;
                cursorPos = start + 3;
                break;
            case 'codeblock':
                newText = `\n\`\`\`javascript\n${selectedText || 'code'}\n\`\`\`\n`;
                cursorPos = start + 11;
                break;
            case 'link':
                newText = `[${selectedText || 'link text'}](https://example.com)`;
                cursorPos = start + 1;
                break;
            case 'image':
                newText = `![alt text](image-url)`;
                cursorPos = start + 2;
                break;
            case 'table':
                newText = `\n| Column 1 | Column 2 |\n|----------|----------|\n| Data 1   | Data 2   |\n\n`;
                cursorPos = start + 2;
                break;
        }

        this.editor.value = before + newText + after;
        this.editor.selectionStart = cursorPos;
        this.editor.focus();

        this.updatePreview();
        this.updateStats();
        this.saveContent();
    }

    handleKeyboardShortcut(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key.toLowerCase()) {
                case 'b':
                    e.preventDefault();
                    this.handleToolbarClick({dataset: {action: 'bold'}});
                    break;
                case 'i':
                    e.preventDefault();
                    this.handleToolbarClick({dataset: {action: 'italic'}});
                    break;
                case 's':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.handleToolbarClick({dataset: {action: 'strikethrough'}});
                    }
                    break;
            }
        }
    }

    updatePreview() {
        const markdown = this.editor.value;
        const html = this.markdownToHtml(markdown);
        this.preview.innerHTML = html;
    }

    markdownToHtml(markdown) {
        let html = markdown;

        // Code blocks (must be before inline code)
        html = html.replace(/```(.*?)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>');

        // Headers
        html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
        html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
        html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');

        // Horizontal rule
        html = html.replace(/^\-{3,}$/gm, '<hr>');

        // Bold
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');

        // Italic
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');

        // Strikethrough
        html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');

        // Links
        html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');

        // Images
        html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1">');

        // Blockquotes
        html = html.replace(/^\> (.*?)$/gm, '<blockquote>$1</blockquote>');

        // Inline code
        html = html.replace(/`(.*?)`/g, '<code>$1</code>');

        // Ordered lists
        html = html.replace(/^\d+\. (.*?)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.*?<\/li>)/s, '<ol>$1</ol>');
        html = html.replace(/<\/li>\n<li>/g, '</li>\n<li>');

        // Unordered lists
        html = html.replace(/^\- (.*?)$/gm, '<li>$1</li>');
        html = html.replace(/^\* (.*?)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.*?<\/li>)/s, match => {
            if (!match.includes('<ol>')) {
                return '<ul>' + match + '</ul>';
            }
            return match;
        });

        // Tables
        html = html.replace(/\|.*\|/g, (match) => {
            const rows = match.split('\n').filter(row => row.trim());
            let table = '<table>';
            rows.forEach((row, idx) => {
                table += '<tr>';
                row.split('|').filter(cell => cell.trim()).forEach(cell => {
                    table += idx === 1 || row.includes('-') ? '' : `<td>${cell.trim()}</td>`;
                    if (idx === 0) {
                        table = table.replace(/<td>/, '<th>').replace(/<\/td>/, '</th>');
                    }
                });
                table += '</tr>';
            });
            table += '</table>';
            return table;
        });

        // Line breaks
        html = html.replace(/\n\n/g, '</p><p>');
        html = '<p>' + html + '</p>';

        // Clean up
        html = html.replace(/<p><\/p>/g, '');
        html = html.replace(/<p>(<(?:h|blockquote|ul|ol|pre|table|hr))/g, '<$1');
        html = html.replace(/((?:h|blockquote|ul|ol|pre|table|hr)>)<\/p>/g, '$1');

        return html;
    }

    updateStats() {
        const text = this.editor.value;
        const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
        const chars = text.length;
        const lines = text.split('\n').length;
        const readTime = Math.ceil(words / 200);

        this.wordCount.textContent = words;
        this.charCount.textContent = chars;
        this.lineCount.textContent = lines;
        this.readTime.textContent = readTime + ' min';
    }

    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
        this.themeToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    }

    saveContent() {
        localStorage.setItem('markdown-content', this.editor.value);
    }

    loadContent() {
        const saved = localStorage.getItem('markdown-content');
        if (saved) {
            this.editor.value = saved;
        }
        const theme = localStorage.getItem('theme');
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            this.themeToggle.textContent = '☀️';
        }
    }

    saveFileName() {
        localStorage.setItem('markdown-filename', this.fileName.value);
    }

    clearContent() {
        if (confirm('Are you sure? This will delete all content.')) {
            this.editor.value = '';
            this.updatePreview();
            this.updateStats();
            this.saveContent();
            this.showToast('Content cleared');
        }
    }

    setSplitView() {
        this.editorPanel.classList.add('active', 'show');
        this.previewPanel.classList.add('active', 'show');
        this.previewPanel.classList.remove('only');
    }

    setPreviewOnly() {
        this.editorPanel.classList.remove('active');
        this.previewPanel.classList.add('active', 'show', 'only');
    }

    showDownloadModal() {
        this.downloadModal.classList.add('active');
    }

    hideDownloadModal() {
        this.downloadModal.classList.remove('active');
    }

    downloadMarkdown() {
        const content = this.editor.value;
        const fileName = this.fileName.value || 'document';
        this.downloadFile(content, `${fileName}.md`, 'text/markdown');
        this.hideDownloadModal();
        this.showToast('Downloaded as Markdown');
    }

    downloadHTML() {
        const html = this.preview.innerHTML;
        const fullHtml = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.fileName.value}</title>
    <style>
        body { font-family: -apple-system, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 1rem; }
        h1, h2, h3 { margin-top: 1.5rem; }
        code { background: #f5f5f5; padding: 0.2rem 0.4rem; border-radius: 3px; }
        pre { background: #f5f5f5; padding: 1rem; border-radius: 6px; overflow-x: auto; }
        blockquote { border-left: 4px solid #ddd; padding: 0.75rem 1rem; margin: 1rem 0; background: #f9f9f9; }
        table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
        table td, table th { border: 1px solid #ddd; padding: 0.75rem; }
        table th { background: #f5f5f5; font-weight: bold; }
    </style>
</head>
<body>
    ${html}
</body>
</html>`;
        const fileName = this.fileName.value || 'document';
        this.downloadFile(fullHtml, `${fileName}.html`, 'text/html');
        this.hideDownloadModal();
        this.showToast('Downloaded as HTML');
    }

    downloadPDF() {
        this.showToast('PDF download requires a library. Download as HTML and convert using online tools.');
        this.hideDownloadModal();
    }

    downloadJSON() {
        const json = JSON.stringify({
            title: this.fileName.value,
            content: this.editor.value,
            html: this.preview.innerHTML,
            metadata: {
                words: this.wordCount.textContent,
                characters: this.charCount.textContent,
                lines: this.lineCount.textContent,
                created: new Date().toISOString()
            }
        }, null, 2);
        const fileName = this.fileName.value || 'document';
        this.downloadFile(json, `${fileName}.json`, 'application/json');
        this.hideDownloadModal();
        this.showToast('Downloaded as JSON');
    }

    downloadFile(content, fileName, mimeType) {
        const blob = new Blob([content], {type: mimeType});
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    showToast(message) {
        document.getElementById('toastMessage').textContent = message;
        this.toast.classList.add('show');
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize
let editor;
document.addEventListener('DOMContentLoaded', () => {
    editor = new MarkdownEditor();
});
