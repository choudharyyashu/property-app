import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  NotFoundException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { diskStorage } = require('multer') as {
  diskStorage: (opts: {
    destination: (
      req: unknown,
      file: { originalname: string },
      cb: (err: Error | null, dest: string) => void,
    ) => void;
    filename: (
      req: unknown,
      file: { originalname: string },
      cb: (err: Error | null, filename: string) => void,
    ) => void;
  }) => any;
};
import { extname, join, resolve } from 'path';
import { existsSync, mkdirSync, unlinkSync } from 'fs';
import { randomUUID } from 'crypto';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto, ChangePasswordDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

const AVATARS_UPLOAD_DIR = resolve(process.cwd(), 'uploads', 'avatars');
const ALLOWED_AVATAR_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@CurrentUser() user: any) {
    return this.authService.getProfile(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateProfile(
    @CurrentUser() user: { id: string },
    @Body() body: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('me/avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(AVATARS_UPLOAD_DIR, { recursive: true });
          cb(null, AVATARS_UPLOAD_DIR);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname || '.png').toLowerCase() || '.png';
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: MAX_AVATAR_BYTES },
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_AVATAR_MIME_TYPES.has(file.mimetype)) {
          cb(new BadRequestException('Only PNG, JPEG, or WEBP images are allowed'), false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  async uploadAvatar(
    @CurrentUser() user: { id: string },
    @UploadedFile() file?: { filename: string; path: string; mimetype: string; size: number },
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }
    try {
      const avatarUrl = `/api/v1/auth/avatar/${file.filename}`;
      return await this.authService.updateAvatar(user.id, avatarUrl, AVATARS_UPLOAD_DIR);
    } catch (err) {
      if (file.path && existsSync(file.path)) {
        try {
          unlinkSync(file.path);
        } catch {
          // Non-fatal cleanup failure
        }
      }
      throw err;
    }
  }

  @Public()
  @Get('avatar/:filename')
  getAvatar(@Param('filename') filename: string, @Res() res: Response) {
    if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
      throw new BadRequestException('Invalid avatar filename');
    }
    const filePath = join(AVATARS_UPLOAD_DIR, filename);
    if (!existsSync(filePath)) {
      throw new NotFoundException('Avatar not found');
    }
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return res.sendFile(filePath);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  async changePassword(
    @CurrentUser() user: { id: string },
    @Body() body: ChangePasswordDto,
  ) {
    return this.authService.changePassword(user.id, body.currentPassword, body.newPassword);
  }
}
