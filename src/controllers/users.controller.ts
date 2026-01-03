import {
  Controller, Get, Post, Put, Delete, Body, Param, UsePipes, ValidationPipe,
  UploadedFile, UploadedFiles, UseInterceptors, BadRequestException
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor, FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { UsersService } from 'src/services/users.service';
import { CreateUserDto } from 'src/DTO/create-user.dto';
import { UpdateUserDto } from 'src/DTO/update-user.dto';

const storage = diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${uniqueSuffix}-${safeName}`);
  },
});

function fileFilter(req: any, file: Express.Multer.File, cb: Function) {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
  if (allowedMimes.includes(file.mimetype)) cb(null, true);
  else cb(new BadRequestException('Unsupported file type'), false);
}

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get() getAllUsers() { return this.usersService.getUsers(); }

  @Post('single')
  @UseInterceptors(FileInterceptor('profileImage', { storage, fileFilter }))
  @UsePipes(new ValidationPipe({ transform: true }))
  addUserSingle(@Body() dto: CreateUserDto, @UploadedFile() profileImage?: Express.Multer.File) {
    return this.usersService.addUser(dto, { profileImage: profileImage ? [profileImage] : [] });
  }

  @Post('multiple')
  @UseInterceptors(FilesInterceptor('gallery', 10, { storage, fileFilter }))
  @UsePipes(new ValidationPipe({ transform: true }))
  addUserMultiple(@Body() dto: CreateUserDto, @UploadedFiles() gallery?: Express.Multer.File[]) {
    return this.usersService.addUser(dto, { gallery: gallery || [] });
  }

  @Post('multi-field')
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'profileImage', maxCount: 1 },
    { name: 'documents', maxCount: 5 }
  ], { storage, fileFilter }))
  @UsePipes(new ValidationPipe({ transform: true }))
  addUserMultiField(@Body() dto: CreateUserDto, @UploadedFiles() files?: { profileImage?: Express.Multer.File[], documents?: Express.Multer.File[] }) {
    return this.usersService.addUser(dto, files || {});
  }

  @Put(':id')
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'profileImage', maxCount: 1 },
    { name: 'gallery', maxCount: 10 },
    { name: 'documents', maxCount: 5 }
  ], { storage, fileFilter }))
  @UsePipes(new ValidationPipe({ transform: true }))
  updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto, @UploadedFiles() files?: { profileImage?: Express.Multer.File[], gallery?: Express.Multer.File[], documents?: Express.Multer.File[] }) {
    return this.usersService.updateUser(id, dto, files || {});
  }

  @Delete(':id') deleteUser(@Param('id') id: string) { return this.usersService.deleteUser(id); }
}
