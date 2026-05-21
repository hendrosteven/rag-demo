export async function getCurrentTimeTool() {
    return `Current server time is: ${new Date().toISOString()}`;
}

export async function calculatorTool(expression: string) {
    const sanitized = expression.replace(/[^-()\d/*+.]/g, '');

    if (!sanitized) {
        return 'Invalid expression';
    }

    try {
        const result = Function(`"use strict"; return (${sanitized})`)(); // please do not use this in production without proper sanitization
        return `Calculation result: ${result}`;
    } catch (error) {
        return 'Error evaluating expression';
    }
}