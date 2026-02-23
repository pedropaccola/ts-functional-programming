/*
 *  Chapter 2: Getting started with functional programming ~in Kotlin~
 */

// As JS is not a pure functional language, Node does not handle Tail Recursion,
// requiring an workaround (trampoline)
// https://www.geeksforgeeks.org/javascript/es6-trampoline-function/
export type Step<T> = T | (() => Step<T>);
export function trampoline<T>(fn: Step<T>): T {
    let result = fn;

    while (typeof result === 'function') {
        result = (result as () => Step<T>)();
    }

    return result;
}

// 1. A factorial function
export function factorial(i: number): number {
    if (!Number.isInteger(i)) throw new Error('the value must be an integer');

    function go(n: number, acc: number): Step<number> {
        if (n <= 0) return acc;
        return () => go(n - 1, n * acc);
    }

    return trampoline(go(i, 1));
}

// Exercise: Fibonacci
export function fibonacci(i: number): number {
    if (!Number.isInteger(i)) throw new Error('the value must be an integer');

    function go(n: number, a: number, b: number): Step<number> {
        if (n <= 0) return a;
        return () => go(n - 1, b, a + b);
    }

    return trampoline(go(i, 0, 1));
}

// 2. A simple program including the `factorial` function
export class Example {
    private static abs(n: number): number {
        if (!Number.isInteger(n))
            throw new Error('the value must be an integer');
        if (n < 0) return -n;
        else return n;
    }

    public static factorial(i: number): number {
        if (!Number.isInteger(i))
            throw new Error('the value must be an integer');

        function go(n: number, acc: number): Step<number> {
            if (n <= 0) return acc;
            else return () => go(n - 1, n * acc);
        }

        return trampoline(go(i, 1));
    }

    public static formatAbs(x: number): string {
        return `The absolute value of ${x} is ${this.abs(x)}`;
    }

    public static formatFactorial(x: number): string {
        return `The factorial of ${x} is ${this.factorial(x)}`;
    }

    // High Order Function (HOF)
    public static formatResult(
        name: string,
        n: number,
        fn: (n: number) => number
    ) {
        return `The ${name} of ${n} is ${fn(n)}`;
    }
}
