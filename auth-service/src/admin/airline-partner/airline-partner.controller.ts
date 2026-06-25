import {
  Controller,
  Post,
  Get,
  Body,
  UploadedFile,
  UseInterceptors,
  
} from '@nestjs/common';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { Param , Put} from '@nestjs/common';
import { Delete } from '@nestjs/common';
import { Patch } from '@nestjs/common';




import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

import { AirlinePartnerService } from './airline-partner.service';

@UseGuards(JwtAuthGuard)
@Controller('admin/airline-partners')
export class AirlinePartnerController {
  constructor(
    private readonly service: AirlinePartnerService,
  ) {}

  

  @Post()
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './auth-service/uploads/airline-partners',
        filename: (req, file, cb) => {
          const filename =
            Date.now() + '-' + file.originalname;

          cb(null, filename);
        },
      }),
    }),
  )
  create(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    return this.service.create({
      image: file.filename,
      displayOrder: Number(body.displayOrder),
    });
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }
  @Get(':id')
findOne(
  @Param('id') id: string,
) {
  return this.service.findOne(+id);
}

@Put(':id')
@UseInterceptors(
  FileInterceptor('image', {
    storage: diskStorage({
      destination:
        './auth-service/uploads/airline-partners',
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
update(
  @Param('id') id: string,
  @UploadedFile() file: Express.Multer.File,
  @Body() body: any,
) {
  return this.service.update(
    +id,
    body,
    file,
  );
}

@Delete(':id')
delete(
  @Param('id') id: string,
) {
  return this.service.delete(+id);
}

@Patch(':id/status')
changeStatus(
  @Param('id') id: string,
  @Body() body: any,
) {
  return this.service.changeStatus(
    +id,
    body.isActive,
  );
}

}