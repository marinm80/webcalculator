/**
 * Calculator Application
 * ES7+ JavaScript implementation of a simple calculator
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
        this.operation = null;
        this.shouldResetDisplay = false;
    }

    delete() {
        if (this.shouldResetDisplay) return;
        
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        // Reset display if needed
        if (this.shouldResetDisplay) {
            this.currentOperand = '0';
            this.shouldResetDisplay = false;
        }

        // Prevent multiple decimal points
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Replace initial 0 with number (except for decimal)
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }
    }

    chooseOperation(operation) {
        // If current is empty or invalid, do nothing
        if (this.currentOperand === '') return;

        // If there's a previous operation, compute first
        if (this.previousOperand !== '') {
            this.compute();
        }

        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.shouldResetDisplay = true;
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        // Validate inputs
        if (isNaN(prev) || isNaN(current)) return;

        // Perform calculation based on operation
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.showError();
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        // Handle result precision
        this.currentOperand = this.roundResult(computation).toString();
        this.operation = null;
        this.previousOperand = '';
        this.shouldResetDisplay = true;
    }

    roundResult(number) {
        // Round to avoid floating point precision issues
        return Math.round(number * 1000000000) / 1000000000;
    }

    showError() {
        this.currentOperand = 'Error';
        this.previousOperand = '';
        this.operation = null;
        this.shouldResetDisplay = true;
        
        // Add shake animation
        this.currentOperandElement.classList.add('error');
        setTimeout(() => {
            this.currentOperandElement.classList.remove('error');
            this.clear();
            this.updateDisplay();
        }, 1000);
    }

    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            // Add thousand separators
            integerDisplay = integerDigits.toLocaleString('en', {
                maximumFractionDigits: 0
            });
        }

        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        // Update current operand display
        if (this.currentOperand === 'Error') {
            this.currentOperandElement.textContent = this.currentOperand;
        } else {
            this.currentOperandElement.textContent = this.getDisplayNumber(this.currentOperand);
        }

        // Update previous operand display
        if (this.operation != null) {
            const operatorSymbols = {
                '+': '+',
                '-': '−',
                '*': '×',
                '/': '÷'
            };
            this.previousOperandElement.textContent = 
                `${this.getDisplayNumber(this.previousOperand)} ${operatorSymbols[this.operation]}`;
        } else {
            this.previousOperandElement.textContent = '';
        }
    }
}

// Initialize calculator
const previousOperandElement = document.getElementById('previousOperand');
const currentOperandElement = document.getElementById('currentOperand');
const calculator = new Calculator(previousOperandElement, currentOperandElement);

// Event listeners for number buttons
document.querySelectorAll('[data-number]').forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.dataset.number);
        calculator.updateDisplay();
    });
});

// Event listeners for operator buttons
document.querySelectorAll('[data-operator]').forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.dataset.operator);
        calculator.updateDisplay();
    });
});

// Event listener for equals button
document.querySelector('[data-action="equals"]').addEventListener('click', () => {
    calculator.compute();
    calculator.updateDisplay();
});

// Event listener for clear button
document.querySelector('[data-action="clear"]').addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

// Event listener for delete button
document.querySelector('[data-action="delete"]').addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

// Keyboard support
document.addEventListener('keydown', (event) => {
    const key = event.key;

    // Numbers and decimal point
    if ((key >= '0' && key <= '9') || key === '.') {
        calculator.appendNumber(key);
        calculator.updateDisplay();
    }

    // Operators
    if (key === '+' || key === '-' || key === '*' || key === '/') {
        calculator.chooseOperation(key);
        calculator.updateDisplay();
    }

    // Equals
    if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
    }

    // Clear
    if (key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }

    // Delete/Backspace
    if (key === 'Backspace') {
        event.preventDefault();
        calculator.delete();
        calculator.updateDisplay();
    }
});

// Initial display update
calculator.updateDisplay();
