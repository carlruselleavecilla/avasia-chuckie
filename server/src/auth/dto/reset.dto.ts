import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { Match } from '../../common/decorators/match.decorator.js';

export class ResetDto {
    @IsEmail()
    @IsNotEmpty()
    @MaxLength(50)
    email!: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(50)
    password!: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(50)
    @Match('password', { message: 'Passwords do not match.' })
    confirmPassword!: string;
}
