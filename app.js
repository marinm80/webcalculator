/**
 * Web Calculator - JavaScript ES7+
 * Features: Basic arithmetic operations, error handling, decimal support
 */

class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === '0' || this.shouldResetScreen) return;
        
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        // Reset screen if needed
        if (this.shouldResetScreen) {
            this.currentOperand = '0';
            this.shouldResetScreen = false;
        }

        // Handle decimal point - prevent multiple decimals
        if (number === '.' && this.currentOperand.includes('.')) return;

        // Handle leading zero
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else if (this.currentOperand === '0' && number === '.') {
            this.currentOperand = '0.';
        } else {
            this.currentOperand += number;
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;

        // If there's a previous operation, calculate it first
        if (this.previousOperand !== '') {
            this.compute();
        }

        this.operation = operation;
        this.previousOperand = `${this.currentOperand} ${operation}`;
        this.shouldResetScreen = true;
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        // Validation
        if (isNaN(prev) || isNaN(current)) return;

        // Perform operations using arrow functions
        const operations = {
            '+': (a, b) => a + b,
            '-': (a, b) => a - b,
            '×': (a, b) => a * b,
            '÷': (a, b) => {
                if (b === 0) {
                    this.handleError('No se puede dividir por cero');
                    return null;
                }
                return a / b;
            }
        };

        // Execute operation
        const operationFn = operations[this.operation];
        if (operationFn) {
            computation = operationFn(prev, current);
            
            // Handle error from division by zero
            if (computation === null) return;
            
            // Format result to avoid floating point precision issues
            computation = Math.round(computation * 100000000) / 100000000;
        } else {
            return;
        }

        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    handleError(message) {
        this.currentOperand = 'Error';
        this.previousOperand = message;
        this.shouldResetScreen = true;
        
        // Add error animation
        this.currentOperandElement.parentElement.classList.add('error');
        setTimeout(() => {
            this.currentOperandElement.parentElement.classList.remove('error');
        }, 500);

        // Auto clear error after 2 seconds
        setTimeout(() => {
            this.clear();
            this.updateDisplay();
        }, 2000);
    }

    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const [integerPart, decimalPart] = stringNumber.split('.');
        
        let integerDisplay;
        if (isNaN(parseFloat(integerPart))) {
            integerDisplay = '';
        } else {
            // Format with thousand separators
            integerDisplay = parseFloat(integerPart).toLocaleString('es', {
                maximumFractionDigits: 0
            });
        }

        if (decimalPart != null) {
            return `${integerDisplay}.${decimalPart}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentOperandElement.textContent = 
            this.currentOperand === '' ? '0' : 
            this.currentOperand === 'Error' ? this.currentOperand :
            this.getDisplayNumber(this.currentOperand);
        
        this.previousOperandElement.textContent = this.previousOperand;
    }
}

// Initialize calculator
const previousOperandElement = document.getElementById('previousOperand');
const currentOperandElement = document.getElementById('currentOperand');
const calculator = new Calculator(previousOperandElement, currentOperandElement);

// Event listeners using modern ES7+ features
const handleNumberClick = (e) => {
    const number = e.target.dataset.number;
    calculator.appendNumber(number);
    calculator.updateDisplay();
};

const handleOperatorClick = (e) => {
    const operator = e.target.dataset.operator;
    calculator.chooseOperation(operator);
    calculator.updateDisplay();
};

const handleActionClick = (e) => {
    const action = e.target.dataset.action;
    
    const actions = {
        'clear': () => calculator.clear(),
        'delete': () => calculator.delete(),
        'equals': () => calculator.compute()
    };

    const actionFn = actions[action];
    if (actionFn) {
        actionFn();
        calculator.updateDisplay();
    }
};

// Add event listeners to all buttons
document.querySelectorAll('[data-number]').forEach(button => {
    button.addEventListener('click', handleNumberClick);
});

document.querySelectorAll('[data-operator]').forEach(button => {
    button.addEventListener('click', handleOperatorClick);
});

document.querySelectorAll('[data-action]').forEach(button => {
    button.addEventListener('click', handleActionClick);
});

// Keyboard support
document.addEventListener('keydown', (e) => {
    // Numbers and decimal
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    
    // Operations
    const operatorMap = {
        '+': '+',
        '-': '-',
        '*': '×',
        '/': '÷',
        'x': '×',
        'X': '×'
    };
    
    if (operatorMap[e.key]) {
        e.preventDefault();
        calculator.chooseOperation(operatorMap[e.key]);
        calculator.updateDisplay();
    }
    
    // Actions
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
    }
    
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
    
    if (e.key === 'Backspace') {
        e.preventDefault();
        calculator.delete();
        calculator.updateDisplay();
    }
});

// Initialize display
calculator.updateDisplay();
