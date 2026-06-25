import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';import { PrismaService } from '../../prisma/prisma.service';
import { CreateAirlinePartnerDto } from './dto/create-airline-partner.dto';

@Injectable()
export class AirlinePartnerService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateAirlinePartnerDto) {
    const airline = await this.prisma.airlinePartner.create({
      data: dto,
    });

    const appUrl = process.env.APP_URL;

    return {
      ...airline,
      imageUrl: `${appUrl}/uploads/airline-partners/${airline.image}`,
    };
  }

 async findAll() {
const appUrl = process.env.APP_URL;

const data = await this.prisma.airlinePartner.findMany({
where: {
deletedAt: null,
},
orderBy: {
displayOrder: 'asc',
},
});

return {
success: true,
message: 'Airline partners fetched successfully',
data: data.map((item) => ({
...item,
imageUrl: `${appUrl}/uploads/airline-partners/${item.image}`,
})),
};
}

async homepageList() {
const appUrl = process.env.APP_URL;

const data = await this.prisma.airlinePartner.findMany({
where: {
isActive: true,
deletedAt: null,
},
orderBy: {
displayOrder: 'asc',
},
});

return data.map((item) => ({
...item,
imageUrl: `${appUrl}/uploads/airline-partners/${item.image}`,
}));
}

async findOne(id: number) {
const appUrl = process.env.APP_URL;

const airline = await this.prisma.airlinePartner.findFirst({
where: {
id,
deletedAt: null,
},
});

if (!airline) {
throw new NotFoundException(
'Airline partner not found',
);
}

return {
success: true,
message: 'Airline partner fetched successfully',
data: {
...airline,
imageUrl: `${appUrl}/uploads/airline-partners/${airline.image}`,
},
};
}

async delete(id: number) {
const airline = await this.prisma.airlinePartner.findFirst({
where: {
id,
deletedAt: null,
},
});

if (!airline) {
throw new NotFoundException(
'Airline partner not found',
);
}

await this.prisma.airlinePartner.update({
where: { id },
data: {
deletedAt: new Date(),
},
});

return {
success: true,
message: 'Airline partner deleted successfully',
};
}

async changeStatus(
  id: number,
  isActive: boolean,
) {
  const airline =
    await this.prisma.airlinePartner.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

  if (!airline) {
    throw new NotFoundException(
      'Airline partner not found',
    );
  }

  const updated =
    await this.prisma.airlinePartner.update({
      where: { id },
      data: {
        isActive,
      },
    });

  const appUrl = process.env.APP_URL;

  return {
    success: true,
    message: `Airline partner ${
      isActive ? 'activated' : 'deactivated'
    } successfully`,
    data: {
      ...updated,
      imageUrl: `${appUrl}/uploads/airline-partners/${updated.image}`,
    },
  };
}
}