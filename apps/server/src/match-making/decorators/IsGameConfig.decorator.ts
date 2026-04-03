import {
	registerDecorator,
	ValidationArguments,
	validateSync,
} from "class-validator";
import { plainToInstance } from "class-transformer";

type ClassType = new (...args: any[]) => any;

export function IsGameConfig(dtoMap: Record<string, ClassType>) {
	return (object: Object, propertyName: string) => {
		registerDecorator({
			name: "isGameConfig",
			target: object.constructor,
			propertyName,
			validator: {
				validate(value: any, args: ValidationArguments) {
					if (!value || typeof value !== "object") return false;

					const dtoClass = dtoMap[value.game_type];
					if (!dtoClass) return false;

					const instance = plainToInstance(dtoClass, value);
					const errors = validateSync(instance);

					return errors.length === 0;
				},

				defaultMessage(args: ValidationArguments) {
					return `Invalid config for game_type: ${args.value?.game_type}`;
				},
			},
		});
	};
}
