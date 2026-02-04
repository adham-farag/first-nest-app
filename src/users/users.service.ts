import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './users.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}
  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    const newUser = new this.userModel(createUserDto);

    return newUser.save();
  }

  async getAll(): Promise<UserDocument[]> {
    return this.userModel.find().exec();
  }

  async get(id: string): Promise<UserDocument> {
    const User = await this.userModel.findById(id).exec();
    if (!User) {
      throw new NotFoundException('user not found');
    }
    return User;
  }
  async update(
    id: string,
    updateuserdto: UpdateUserDto,
  ): Promise<UserDocument> {
    const queryResult = await this.userModel
      .findByIdAndUpdate(id, updateuserdto, { new: true, runValidators: true })
      .exec();
    if (!queryResult) {
      throw new NotFoundException('user not found');
    } else {
      return queryResult;
    }
  }
  async Remove(id: string): Promise<UserDocument> {
    const queryResult = await this.userModel
      .findByIdAndUpdate(
        id,
        {
          isDeleted: true,
        },
        { new: true, runValidators: true },
      )
      .exec();
    if (!queryResult) {
      throw new NotFoundException('user not found');
    } else {
      return queryResult;
    }
  }
  async restore(id: string): Promise<UserDocument | null> {
    const queryResult = await this.userModel
      .findByIdAndUpdate(
        id,
        {
          isDeleted: false,
        },
        { new: true, runValidators: true },
      )
      .exec();
    if (!queryResult) {
      throw new NotFoundException('user not found');
    }
    return queryResult;
  }
  async findByEmail(email: string): Promise<UserDocument | null> {
    const user = await this.userModel.findOne({ email }).exec();
    return user;
  }
  async setRefreshToken(refreshToken: string | null, userId: string) {
    return await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          refreshToken,
        },
        { new: true },
      )
      .exec();
  }
  async getUserIfRefreshTokenMatches(refreshToken: string, userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user || !user.refreshToken) return null;

    const match = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!match) throw new UnauthorizedException('invalid refresh token');
    return user;
  }
  async findById(userId: string): Promise<UserDocument | null> {
    const queryResult = await this.userModel.findById(userId);
    return queryResult;
  }
  async updateProfileImage(userId: string, imagePath: string) {
    return await this.userModel.findByIdAndUpdate(
      userId,
      {
        profileImage: imagePath,
      },
      { new: true },
    );
  }
}
