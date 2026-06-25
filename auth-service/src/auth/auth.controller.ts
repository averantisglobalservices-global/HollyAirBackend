import {
Body,
Controller,
Post,
UseGuards,
Get,
Request,
} from '@nestjs/common';

import {
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

import { JwtAuthGuard } from './jwt-auth.guard';

import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('auth')
export class AuthController {
constructor(
private readonly authService: AuthService,
) {}

@Post('register')
register(
@Body() body: RegisterDto,
) {
return this.authService.register(body);
}

@Post('login')
login(
@Body() body: LoginDto,
) {
return this.authService.login(body);
}

@UseGuards(JwtAuthGuard)
@Get('me')
getProfile(
  @Request() req: any,
) {
  return this.authService.getProfile(
    req.user.userId,
  );
}
@UseGuards(JwtAuthGuard)
@Put('profile')
@UseInterceptors(
  FileInterceptor('profileImage', {
    storage: diskStorage({
      destination:
        './auth-service/uploads/profiles',
      filename: (
        req,
        file,
        cb,
      ) => {
        cb(
          null,
          Date.now() +
            '-' +
            file.originalname,
        );
      },
    }),
  }),
)

@UseGuards(JwtAuthGuard)
updateProfile(
  @Request() req: any,
  @UploadedFile()
  file: Express.Multer.File,
  @Body() body: any,
) {
  return this.authService.updateProfile(
    req.user.userId,
    body,
    file,
  );
}

@UseGuards(JwtAuthGuard)
@Put('change-password')
changePassword(
  @Request() req: any,
  @Body()
  body: ChangePasswordDto,
) {
  return this.authService.changePassword(
    req.user.userId,
    body,
  );
}
}
