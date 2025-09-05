// AI Tools Library JavaScript

class AIToolsLibrary {
    constructor() {
        this.allTools = [];
        this.filteredTools = [];
        this.currentCategory = 'all';
        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.loadTools();
    }

    setupEventListeners() {
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleCategoryFilter(e.target.dataset.category);
            });
        });

        // Search input
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Add tool modal
        const addToolBtn = document.getElementById('addToolBtn');
        const modal = document.getElementById('addToolModal');
        const closeBtn = document.querySelector('.close');
        const form = document.getElementById('addToolForm');

        addToolBtn.addEventListener('click', () => {
            modal.style.display = 'block';
        });

        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddTool();
        });
    }

    async loadTools() {
        try {
            this.showLoading(true);
            const response = await fetch('/api/tools');
            
            if (!response.ok) {
                throw new Error('Failed to load tools');
            }
            
            this.allTools = await response.json();
            this.filteredTools = [...this.allTools];
            this.renderTools();
        } catch (error) {
            console.error('Error loading tools:', error);
            this.showError('Failed to load tools. Please refresh the page.');
        } finally {
            this.showLoading(false);
        }
    }

    handleCategoryFilter(category) {
        // Update active button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        this.currentCategory = category;
        this.filterAndRender();
    }

    handleSearch(searchTerm) {
        this.searchTerm = searchTerm.toLowerCase();
        this.filterAndRender();
    }

    filterAndRender() {
        this.filteredTools = this.allTools.filter(tool => {
            // Category filter
            const categoryMatch = this.currentCategory === 'all' || 
                                tool.category === this.currentCategory;
            
            // Search filter
            const searchMatch = !this.searchTerm || 
                              tool.name.toLowerCase().includes(this.searchTerm) ||
                              tool.description.toLowerCase().includes(this.searchTerm);
            
            return categoryMatch && searchMatch;
        });
        
        this.renderTools();
    }

    renderTools() {
        const container = document.getElementById('toolsContainer');
        
        if (this.filteredTools.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; color: white; padding: 40px; grid-column: 1 / -1;">
                    <h3>No tools found</h3>
                    <p>Try adjusting your search or filter criteria</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.filteredTools.map(tool => this.createToolCard(tool)).join('');
    }

    createToolCard(tool) {
        const date = new Date(tool.added_at).toLocaleDateString();
        
        return `
            <div class="tool-card" data-category="${tool.category}">
                <div class="tool-header">
                    <h3 class="tool-name">${this.escapeHtml(tool.name)}</h3>
                    <span class="tool-category">${this.escapeHtml(tool.category)}</span>
                </div>
                <p class="tool-description">${this.escapeHtml(tool.description)}</p>
                <div class="tool-footer">
                    <a href="${this.escapeHtml(tool.url)}" target="_blank" class="tool-link">
                        Visit Tool →
                    </a>
                    <span class="tool-date">${date}</span>
                </div>
            </div>
        `;
    }

    async handleAddTool() {
        const form = document.getElementById('addToolForm');
        const formData = new FormData(form);
        
        const toolData = {
            name: document.getElementById('toolName').value,
            description: document.getElementById('toolDescription').value,
            url: document.getElementById('toolUrl').value,
            category: document.getElementById('toolCategory').value
        };

        try {
            const response = await fetch('/api/tools', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(toolData)
            });

            if (!response.ok) {
                throw new Error('Failed to add tool');
            }

            // Close modal and reset form
            document.getElementById('addToolModal').style.display = 'none';
            form.reset();
            
            // Reload tools
            await this.loadTools();
            
            this.showSuccess('Tool added successfully!');
        } catch (error) {
            console.error('Error adding tool:', error);
            this.showError('Failed to add tool. Please try again.');
        }
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        const container = document.getElementById('toolsContainer');
        
        if (show) {
            loading.style.display = 'block';
            container.style.display = 'none';
        } else {
            loading.style.display = 'none';
            container.style.display = 'grid';
        }
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1001',
            backgroundColor: type === 'error' ? '#ff5252' : '#4caf50',
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
        });
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        
        return text.toString().replace(/[&<>"']/g, (m) => map[m]);
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new AIToolsLibrary();
});