import { IsDateString, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class UpdateDto {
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
}
