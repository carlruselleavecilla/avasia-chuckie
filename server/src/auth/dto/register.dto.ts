import { IsDateString, IsEmail, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Match } from '../../common/decorators/match.decorator.js';

export class RegisterDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    fullName!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    nickname!: string;

    @IsNotEmpty()
    @IsDateString()
    birthDate!: string;

    @IsString()
    @IsNotEmpty()
    @Matches(/^09\d{9}$/, { message: 'mobileNumber must be a valid Philippine mobile number.' })
    mobileNumber!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    address!: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(50)
    username!: string;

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
