const display = document.getElementById('display');
const keypad = document.getElementById('keypad');

const state = {
    current: '',
    tokens: []
};

const operators = new Set(['+', '-', '*', '/']);
const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };

const render = () => {
    const composed = [...state.tokens, state.current || ''].join('');
    display.value = composed || '0';
};

const commitCurrent = () => {
    if (state.current !== '') {
        state.tokens.push(state.current);
        state.current = '';
    }
};

const addDigit = (digit) => {
    if (digit === '.' && state.current.includes('.')) return;
    if (digit === '.' && state.current === '') {
        state.current = '0.';
    } else {
        state.current += digit;
    }
    render();
};

const addOperator = (op) => {
    if (!operators.has(op)) return;
    if (state.current === '' && state.tokens.length === 0) return;
    commitCurrent();
    const last = state.tokens[state.tokens.length - 1];
    if (operators.has(last)) {
        state.tokens[state.tokens.length - 1] = op;
    } else {
        state.tokens.push(op);
    }
    render();
};

const clearAll = () => {
    state.current = '';
    state.tokens = [];
    render();
};

const deleteLast = () => {
    if (state.current !== '') {
        state.current = state.current.slice(0, -1);
    } else if (state.tokens.length) {
        const last = state.tokens.pop();
        if (!operators.has(last)) {
            state.current = last.slice(0, -1);
        }
    }
    render();
};

const toPostfix = (tokens) => {
    const output = [];
    const stack = [];
    tokens.forEach((token) => {
        if (operators.has(token)) {
            while (stack.length && precedence[stack[stack.length - 1]] >= precedence[token]) {
                output.push(stack.pop());
            }
            stack.push(token);
        } else {
            output.push(token);
        }
    });
    while (stack.length) {
        output.push(stack.pop());
    }
    return output;
};

const evaluateTokens = (tokens) => {
    const postfix = toPostfix(tokens);
    const stack = [];
    postfix.forEach((token) => {
        if (!operators.has(token)) {
            stack.push(parseFloat(token));
            return;
        }
        const b = stack.pop();
        const a = stack.pop();
        if (token === '+') stack.push(a + b);
        if (token === '-') stack.push(a - b);
        if (token === '*') stack.push(a * b);
        if (token === '/') stack.push(b === 0 ? NaN : a / b);
    });
    return stack.pop();
};

const calculate = () => {
    commitCurrent();
    if (!state.tokens.length) return;
    if (operators.has(state.tokens[state.tokens.length - 1])) {
        state.tokens.pop();
    }
    const result = evaluateTokens(state.tokens);
    if (Number.isFinite(result)) {
        state.current = result.toString();
        state.tokens = [];
    } else {
        display.value = 'Error';
        state.current = '';
        state.tokens = [];
        return;
    }
    render();
};

const handleAction = (action, value) => {
    if (action === 'clear') return clearAll();
    if (action === 'delete') return deleteLast();
    if (action === 'equals') return calculate();
    if (value !== undefined) {
        if (operators.has(value)) return addOperator(value);
        return addDigit(value);
    }
};

keypad.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    const action = target.dataset.action;
    const value = target.dataset.value;
    handleAction(action, value);
});

document.addEventListener('keydown', (event) => {
    const { key } = event;
    if (key >= '0' && key <= '9') return handleAction(null, key);
    if (key === '.') return handleAction(null, '.');
    if (operators.has(key)) {
        event.preventDefault();
        return handleAction(null, key);
    }
    if (key === 'Enter') {
        event.preventDefault();
        return handleAction('equals');
    }
    if (key === 'Backspace') {
        event.preventDefault();
        return handleAction('delete');
    }
    if (key === 'Escape') return handleAction('clear');
});

render();
