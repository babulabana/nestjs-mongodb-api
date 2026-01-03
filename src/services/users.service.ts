import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from 'src/user.schema';
import { CreateUserDto } from 'src/DTO/create-user.dto';
import { UpdateUserDto } from 'src/DTO/update-user.dto';
import * as fs from 'fs';
import { join } from 'path';

@Injectable()
export class UsersService {
  private uploadPath = join(process.cwd(), 'uploads');

  constructor(@InjectModel('User') private userModel: Model<User>) {
    if (!fs.existsSync(this.uploadPath)) fs.mkdirSync(this.uploadPath, { recursive: true });
  }

  getUsers() {
    return this.userModel.find().exec();
  }

  async addUser(createUserDto: CreateUserDto, files?: { profileImage?: Express.Multer.File[], gallery?: Express.Multer.File[], documents?: Express.Multer.File[] }) {
    const newUser = new this.userModel({
      ...createUserDto,
      profileImage: files?.profileImage?.[0]?.path || null,
      gallery: files?.gallery?.map(f => f.path) || [],
      documents: files?.documents?.map(f => f.path) || [],
    });
    return newUser.save();
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto, files?: { profileImage?: Express.Multer.File[], gallery?: Express.Multer.File[], documents?: Express.Multer.File[] }) {
    if (files) {
      if (files.profileImage) updateUserDto.profileImage = files.profileImage[0].path;
      if (files.gallery) updateUserDto.gallery = files.gallery.map(f => f.path);
      if (files.documents) updateUserDto.documents = files.documents.map(f => f.path);
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(id, updateUserDto, { new: true });
    if (!updatedUser) throw new BadRequestException(`User with ID ${id} not found`);
    return updatedUser;
  }

  async deleteUser(id: string) {
    const deletedUser = await this.userModel.findByIdAndDelete(id);
    if (!deletedUser) throw new BadRequestException(`User with ID ${id} not found`);
    return { message: 'User deleted successfully' };
  }
}
