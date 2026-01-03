import { IsString, IsNotEmpty, Length, IsInt, Min, Max, Matches, IsOptional, IsArray } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 50)
  name: string;

  @IsInt()
  @Min(0)
  @Max(120)
  age: number;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{10}$/)
  mobileNo: string;

  @IsString()
  @IsOptional()
  profileImage?: string;

  @IsArray()
  @IsOptional()
  gallery?: string[];

  @IsArray()
  @IsOptional()
  documents?: string[];
}
