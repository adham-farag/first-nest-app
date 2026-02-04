import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Put,
  Delete,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  BadRequestException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserDocument } from './users.schema';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RoleGuard } from 'src/auth/guards/role.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<UserDocument> {
    return this.usersService.create(createUserDto);
  }
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Get()
  async getAll(): Promise<UserDocument[]> {
    return this.usersService.getAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async get(@Req() req: any): Promise<UserDocument> {
    const userId = req.user.userId;
    return this.usersService.get(userId);
  }
  @Put(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() updateuserdto: UpdateUserDto,
  ): Promise<UserDocument | null> {
    const updateResult = await this.usersService.update(id, updateuserdto);
    return updateResult;
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<UserDocument | null> {
    return await this.usersService.Remove(id);
  }
  @Patch(':id')
  async restore(@Param('id') id: string): Promise<UserDocument | null> {
    return await this.usersService.restore(id);
  }

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `profile-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 2 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
          return cb(
            new BadRequestException(
              'Only images with (png,jpg,jpeg) are allowed',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req) {
    await this.usersService.updateProfileImage(req.user.userId, file.path);

    const fullUrl = `${req.protocol}://${req.get('host')}/public/${file.filename}`;

    return {
      message: 'Profile Image Updated',
      imageUrl: fullUrl,
    };
  }
}
