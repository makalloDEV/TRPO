import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VacanciesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.vacancy.findMany({
      orderBy: {
        title: 'asc',
      },
    });
  }
}

