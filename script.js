class ToolboxApp {
    constructor() {
        this.todos = this.loadTodos();
        this.habits = this.loadHabits();
        this.lotteryItems = [];
        this.currentFilter = 'all';
        this.currentDate = new Date();
        this.calcDisplay = '';
        this.calcHistory = '';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderTodos();
        this.renderHabits();
        this.renderCalendar();
        this.renderLotteryItems();
    }

    setupEventListeners() {
        const navBtns = document.querySelectorAll('.nav-btn');
        navBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTool(e.target.closest('.nav-btn').dataset.tool));
        });

        document.getElementById('add-todo').addEventListener('click', () => this.addTodo());
        document.getElementById('todo-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        document.getElementById('export-todo').addEventListener('click', () => this.exportTodos());
        document.getElementById('export-habit').addEventListener('click', () => this.exportHabits());

        document.getElementById('add-habit').addEventListener('click', () => this.addHabit());
        document.getElementById('habit-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.addHabit();
        });

        document.getElementById('prev-month').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('next-month').addEventListener('click', () => this.changeMonth(1));

        document.getElementById('swap-units').addEventListener('click', () => this.swapUnits());
        document.getElementById('convert-btn').addEventListener('click', () => this.convertUnits());

        document.getElementById('add-lottery-item').addEventListener('click', () => this.addLotteryItems());
        document.getElementById('lottery-items').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.addLotteryItems();
        });
        document.getElementById('clear-lottery').addEventListener('click', () => this.clearLottery());
        document.getElementById('start-lottery').addEventListener('click', () => this.startLottery());

        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    switchTool(toolName) {
        const panels = document.querySelectorAll('.tool-panel');
        const navBtns = document.querySelectorAll('.nav-btn');
        
        panels.forEach(panel => panel.classList.remove('active'));
        navBtns.forEach(btn => btn.classList.remove('active'));
        
        document.getElementById(`${toolName}-panel`).classList.add('active');
        document.querySelector(`[data-tool="${toolName}"]`).classList.add('active');
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type} show`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    showLoading(show = true) {
        const loading = document.getElementById('loading');
        loading.classList.toggle('show', show);
    }

    loadTodos() {
        const stored = localStorage.getItem('todos');
        return stored ? JSON.parse(stored) : [];
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    addTodo() {
        const input = document.getElementById('todo-input');
        const text = input.value.trim();
        
        if (!text) {
            this.showToast('请输入待办事项', 'error');
            return;
        }

        const todo = {
            id: Date.now(),
            text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderTodos();
        input.value = '';
        this.showToast('待办事项添加成功', 'success');
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
        }
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveTodos();
        this.renderTodos();
        this.showToast('待办事项已删除', 'info');
    }

    setFilter(filter) {
        this.currentFilter = filter;
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        this.renderTodos();
    }

    renderTodos() {
        const list = document.getElementById('todo-list');
        const filtered = this.todos.filter(todo => {
            if (this.currentFilter === 'all') return true;
            return todo.completed === (this.currentFilter === 'completed');
        });

        if (filtered.length === 0) {
            list.innerHTML = '<li style="text-align: center; padding: 30px; color: var(--text-secondary);">暂无待办事项</li>';
        } else {
            list.innerHTML = filtered.map(todo => `
                <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                    <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="app.toggleTodo(${todo.id})"></div>
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <button class="todo-delete" onclick="app.deleteTodo(${todo.id})">×</button>
                </li>
            `).join('');
        }

        this.updateTodoStats();
    }

    updateTodoStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const pending = total - completed;

        document.getElementById('todo-total').textContent = total;
        document.getElementById('todo-completed').textContent = completed;
        document.getElementById('todo-pending').textContent = pending;
    }

    exportTodos() {
        const data = JSON.stringify(this.todos, null, 2);
        this.downloadFile(data, 'todos.json', 'application/json');
        this.showToast('待办数据已导出', 'success');
    }

    loadHabits() {
        const stored = localStorage.getItem('habits');
        return stored ? JSON.parse(stored) : [];
    }

    saveHabits() {
        localStorage.setItem('habits', JSON.stringify(this.habits));
    }

    addHabit() {
        const input = document.getElementById('habit-input');
        const text = input.value.trim();
        
        if (!text) {
            this.showToast('请输入习惯名称', 'error');
            return;
        }

        const habit = {
            id: Date.now(),
            name: text,
            color: this.getRandomColor(),
            checkins: []
        };

        this.habits.push(habit);
        this.saveHabits();
        this.renderHabits();
        input.value = '';
        this.showToast('习惯添加成功', 'success');
    }

    deleteHabit(id) {
        this.habits = this.habits.filter(h => h.id !== id);
        this.saveHabits();
        this.renderHabits();
        this.showToast('习惯已删除', 'info');
    }

    getRandomColor() {
        const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    renderHabits() {
        const list = document.getElementById('habit-list');
        
        if (this.habits.length === 0) {
            list.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-secondary);">暂无习惯，添加一个吧！</div>';
        } else {
            list.innerHTML = this.habits.map(habit => `
                <div class="habit-item" data-id="${habit.id}">
                    <div class="habit-color" style="background: ${habit.color}"></div>
                    <span class="habit-name">${this.escapeHtml(habit.name)}</span>
                    <button class="habit-delete" onclick="app.deleteHabit(${habit.id})">×</button>
                </div>
            `).join('');
        }
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        document.getElementById('current-month').textContent = `${year}年${month + 1}月`;
        
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        
        const calendar = document.getElementById('habit-calendar');
        let html = '';
        
        for (let i = firstDay - 1; i >= 0; i--) {
            html += `<div class="calendar-day other-month">${daysInPrevMonth - i}</div>`;
        }
        
        const today = new Date();
        const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isChecked = this.isDateChecked(dateStr);
            const isToday = isCurrentMonth && today.getDate() === day;
            
            html += `
                <div class="calendar-day ${isToday ? 'today' : ''} ${isChecked ? 'checked' : ''}" 
                     data-date="${dateStr}" onclick="app.toggleDateCheck('${dateStr}')">
                    ${day}
                </div>
            `;
        }
        
        const remainingDays = 42 - (firstDay + daysInMonth);
        for (let i = 1; i <= remainingDays; i++) {
            html += `<div class="calendar-day other-month">${i}</div>`;
        }
        
        calendar.innerHTML = html;
    }

    isDateChecked(dateStr) {
        return this.habits.some(habit => habit.checkins.includes(dateStr));
    }

    toggleDateCheck(dateStr) {
        this.habits.forEach(habit => {
            const index = habit.checkins.indexOf(dateStr);
            if (index > -1) {
                habit.checkins.splice(index, 1);
            } else {
                habit.checkins.push(dateStr);
            }
        });
        this.saveHabits();
        this.renderCalendar();
        this.showToast('打卡状态已更新', 'success');
    }

    changeMonth(delta) {
        this.currentDate = new Date(
            this.currentDate.getFullYear(),
            this.currentDate.getMonth() + delta,
            1
        );
        this.renderCalendar();
    }

    exportHabits() {
        const data = JSON.stringify(this.habits, null, 2);
        this.downloadFile(data, 'habits.json', 'application/json');
        this.showToast('习惯数据已导出', 'success');
    }

    appendToDisplay(value) {
        if (value === 'C') {
            this.calcDisplay = '';
            this.calcHistory = '';
        } else {
            this.calcDisplay += value;
        }
        this.updateCalcDisplay();
    }

    updateCalcDisplay() {
        document.getElementById('calc-display').textContent = this.calcDisplay || '0';
        document.getElementById('calc-history').textContent = this.calcHistory;
    }

    calculate() {
        try {
            const expression = this.calcDisplay
                .replace('×', '*')
                .replace('÷', '/');
            
            this.calcHistory = this.calcDisplay;
            const result = eval(expression);
            
            if (typeof result === 'number' && isFinite(result)) {
                this.calcDisplay = result.toString();
            } else {
                throw new Error('计算错误');
            }
        } catch (error) {
            this.calcDisplay = '错误';
        }
        this.updateCalcDisplay();
    }

    swapUnits() {
        const from = document.getElementById('from-unit');
        const to = document.getElementById('to-unit');
        const input = document.getElementById('input-value');
        const output = document.getElementById('output-value');
        
        const temp = from.value;
        from.value = to.value;
        to.value = temp;
        
        const tempValue = input.value;
        input.value = output.value;
        output.value = tempValue;
    }

    convertUnits() {
        const fromUnit = document.getElementById('from-unit').value;
        const toUnit = document.getElementById('to-unit').value;
        const inputValue = parseFloat(document.getElementById('input-value').value);
        
        if (isNaN(inputValue)) {
            this.showToast('请输入有效数值', 'error');
            return;
        }

        let result = this.convertValue(inputValue, fromUnit, toUnit);
        document.getElementById('output-value').value = result.toFixed(6);
        this.showToast('转换成功', 'success');
    }

    convertValue(value, from, to) {
        if (from === to) return value;

        const conversions = {
            meter: { kilometer: 0.001, centimeter: 100, inch: 39.3701, foot: 3.28084, yard: 1.09361, mile: 0.000621371 },
            kilometer: { meter: 1000, centimeter: 100000, inch: 39370.1, foot: 3280.84, yard: 1093.61, mile: 0.621371 },
            centimeter: { meter: 0.01, kilometer: 0.00001, inch: 0.393701, foot: 0.0328084, yard: 0.0109361, mile: 0.00000621371 },
            inch: { meter: 0.0254, kilometer: 0.0000254, centimeter: 2.54, foot: 0.0833333, yard: 0.0277778, mile: 0.0000157828 },
            foot: { meter: 0.3048, kilometer: 0.0003048, centimeter: 30.48, inch: 12, yard: 0.333333, mile: 0.000189394 },
            yard: { meter: 0.9144, kilometer: 0.0009144, centimeter: 91.44, inch: 36, foot: 3, mile: 0.000568182 },
            mile: { meter: 1609.34, kilometer: 1.60934, centimeter: 160934, inch: 63360, foot: 5280, yard: 1760 },
            
            kilogram: { gram: 1000, pound: 2.20462, ounce: 35.274 },
            gram: { kilogram: 0.001, pound: 0.00220462, ounce: 0.035274 },
            pound: { kilogram: 0.453592, gram: 453.592, ounce: 16 },
            ounce: { kilogram: 0.0283495, gram: 28.3495, pound: 0.0625 },
            
            celsius: { fahrenheit: (v) => v * 9/5 + 32, kelvin: (v) => v + 273.15 },
            fahrenheit: { celsius: (v) => (v - 32) * 5/9, kelvin: (v) => (v - 32) * 5/9 + 273.15 },
            kelvin: { celsius: (v) => v - 273.15, fahrenheit: (v) => (v - 273.15) * 9/5 + 32 },
            
            'square-meter': { 'square-kilometer': 0.000001, hectare: 0.0001, acre: 0.000247105 },
            'square-kilometer': { 'square-meter': 1000000, hectare: 100, acre: 247.105 },
            hectare: { 'square-meter': 10000, 'square-kilometer': 0.01, acre: 2.47105 },
            acre: { 'square-meter': 4046.86, 'square-kilometer': 0.00404686, hectare: 0.404686 }
        };

        if (conversions[from] && typeof conversions[from][to] === 'number') {
            return value * conversions[from][to];
        } else if (conversions[from] && typeof conversions[from][to] === 'function') {
            return conversions[from][to](value);
        } else if (conversions[to] && typeof conversions[to][from] === 'number') {
            return value / conversions[to][from];
        } else if (conversions[to] && typeof conversions[to][from] === 'function') {
            return conversions[to][from](value);
        }
        
        return value;
    }

    addLotteryItems() {
        const textarea = document.getElementById('lottery-items');
        const items = textarea.value
            .split('\n')
            .map(item => item.trim())
            .filter(item => item);
        
        if (items.length === 0) {
            this.showToast('请输入抽奖选项', 'error');
            return;
        }

        items.forEach(item => {
            if (!this.lotteryItems.includes(item)) {
                this.lotteryItems.push(item);
            }
        });

        textarea.value = '';
        this.renderLotteryItems();
        this.showToast(`已添加 ${items.length} 个选项`, 'success');
    }

    renderLotteryItems() {
        const list = document.getElementById('lottery-list');
        
        if (this.lotteryItems.length === 0) {
            list.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-secondary);">暂无抽奖选项</div>';
        } else {
            list.innerHTML = this.lotteryItems.map((item, index) => `
                <div class="lottery-item">
                    <span class="lottery-item-text">${this.escapeHtml(item)}</span>
                    <button class="lottery-item-remove" onclick="app.removeLotteryItem(${index})">×</button>
                </div>
            `).join('');
        }
    }

    removeLotteryItem(index) {
        this.lotteryItems.splice(index, 1);
        this.renderLotteryItems();
    }

    clearLottery() {
        this.lotteryItems = [];
        this.renderLotteryItems();
        document.getElementById('lottery-result').innerHTML = '';
        this.showToast('已清空所有选项', 'info');
    }

    startLottery() {
        if (this.lotteryItems.length < 2) {
            this.showToast('请至少添加2个抽奖选项', 'error');
            return;
        }

        const btn = document.getElementById('start-lottery');
        const resultDiv = document.getElementById('lottery-result');
        
        btn.disabled = true;
        btn.classList.add('running');
        
        resultDiv.innerHTML = '<span>抽奖中...</span>';
        
        let count = 0;
        const maxCount = 20;
        const interval = setInterval(() => {
            const randomIndex = Math.floor(Math.random() * this.lotteryItems.length);
            resultDiv.innerHTML = `<span>${this.escapeHtml(this.lotteryItems[randomIndex])}</span>`;
            
            count++;
            if (count >= maxCount) {
                clearInterval(interval);
                const winnerIndex = Math.floor(Math.random() * this.lotteryItems.length);
                const winner = this.lotteryItems[winnerIndex];
                resultDiv.innerHTML = `<span>🎉 ${this.escapeHtml(winner)} 🎉</span>`;
                resultDiv.classList.add('winner');
                btn.disabled = false;
                btn.classList.remove('running');
                this.showToast(`恭喜 ${winner} 中奖！`, 'success');
            }
        }, 100);
    }

    downloadFile(content, filename, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key.toLowerCase()) {
                case 'n':
                    e.preventDefault();
                    const activePanel = document.querySelector('.tool-panel.active');
                    if (activePanel.id === 'todo-panel') {
                        document.getElementById('todo-input').focus();
                    } else if (activePanel.id === 'habit-panel') {
                        document.getElementById('habit-input').focus();
                    }
                    break;
                case 's':
                    e.preventDefault();
                    this.showToast('数据已自动保存', 'info');
                    break;
            }
        }
        
        if (e.key === 'Escape') {
            document.activeElement?.blur();
        }
    }
}

const app = new ToolboxApp();