import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

export function Match(property: string, validationOptions?: ValidationOptions) {
    return function (object: object, propertyName: string) {
        registerDecorator({
            name: 'match',
            target: object.constructor,
            propertyName,
            options: validationOptions,
            constraints: [property],
            validator: {
                validate(value: unknown, args: ValidationArguments) {
                    const [relatedProperty] = args.constraints;
                    const relatedValue = (args.object as Record<string, unknown>)[relatedProperty];

                    return value === relatedValue;
                },
                defaultMessage(args: ValidationArguments) {
                    return `${args.property} must match ${args.constraints[0]}.`;
                },
            },
        });
    };
}
