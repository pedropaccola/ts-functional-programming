/*
 *    Chapter 1: What is functional programming?
 */

// Base concrete export classes for examples
export class Coffee {
    private readonly _price: number;
    constructor() {
        this._price = 5;
    }
    get price() {
        return this._price;
    }
}
export class CreditCard {
    charge(_price: number) {}
}

// 1. Program with side effects
export class Cafe {
    buyCoffee(cc: CreditCard): Coffee {
        const coffee = new Coffee();
        // A side effect
        cc.charge(coffee.price);
        return coffee;
    }
}

// 2. Adding a Payments object
export interface Payments {
    charge(cc: CreditCard, amount: number): void;
}

export class Cafe2 {
    buyCoffee(cc: CreditCard, p: Payments): Coffee {
        const coffee = new Coffee();
        // Still side-effect, however the payments can be made into an interface
        // that we can mock to improve testing. However it is still awkward
        // because we need to keep track of the mocked instance state and
        // assert if the state changed after a charge was made
        p.charge(cc, coffee.price);
        return coffee;
    }
}

// 3. A more functional approach to buying coffee
export class Charge {
    private readonly _amount: number;
    private readonly _cc: CreditCard;

    constructor(cc: CreditCard, amount: number) {
        this._cc = cc;
        this._amount = amount;
    }

    get cc(): CreditCard {
        return this._cc;
    }
    get amount(): number {
        return this._amount;
    }

    combine(other: Charge): Charge {
        if (this.cc === other.cc) {
            return new Charge(this.cc, this.amount + other.amount);
        } else {
            // Throwing errors is still not ideal in function programming
            throw new Error('Cannot combine charges to different cards');
        }
    }
}

export function coalesce(charges: Charge[]): Charge[] {
    // Group by Credit Card
    const groupedCharges = charges.reduce((acc, charge) => {
        const key = charge.cc;
        const group = acc.get(key) || [];
        acc.set(key, [...group, charge]);
        return acc;
    }, new Map<CreditCard, Charge[]>());

    // Merge charges from same credit card using combine()
    const mergeCharges = (group: Charge[]) =>
        group.reduce((charge1, charge2) => charge1.combine(charge2));

    // Construct a new array from the merged charges
    return Array.from(groupedCharges.values()).map(mergeCharges);
}

export class Cafe3 {
    buyCoffee(cc: CreditCard): { coffee: Coffee; charge: Charge } {
        const coffee = new Coffee();
        const charge = new Charge(cc, coffee.price);
        // Pure function, we are returning a new data object containing the charge
        // information to be processed later, the charge object also contains
        // a helpful method to combine multiple charges to the same creditCard
        // for later processing and can be easily tested.
        return {
            coffee,
            charge,
        };
    }

    buyCoffees(
        cc: CreditCard,
        amount: number
    ): { coffees: Coffee[]; charge: Charge } {
        const purchases = Array.from({ length: amount }, () =>
            this.buyCoffee(cc)
        );

        const coffees = purchases.map((purchase) => purchase.coffee);
        const charges = purchases.map((purchase) => purchase.charge);

        const charge = charges.reduce((charge1, charge2) =>
            charge1.combine(charge2)
        );

        return {
            coffees,
            charge,
        };
    }
}
