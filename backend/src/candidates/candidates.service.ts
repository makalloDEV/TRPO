import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SearchCandidatesDto } from './dto/search-candidates.dto';

@Injectable()
export class CandidatesService {
  constructor(private readonly prisma: PrismaService) {}

  async search(dto: SearchCandidatesDto) {
    if (
      dto.minAge !== undefined &&
      dto.maxAge !== undefined &&
      dto.minAge > dto.maxAge
    ) {
      throw new BadRequestException(
        'Минимальный возраст не может быть больше максимального.',
      );
    }

    const normalizedCity = dto.city?.trim();
    const normalizedSkills = [...new Set(
      (dto.skills ?? [])
        .map((skill) => skill.trim().toLowerCase())
        .filter(Boolean),
    )];
    const requestedPage = dto.page ?? 1;
    const pageSize = dto.pageSize ?? 10;

    const ageFilter: { gte?: number; lte?: number } = {};
    if (dto.minAge !== undefined) {
      ageFilter.gte = dto.minAge;
    }
    if (dto.maxAge !== undefined) {
      ageFilter.lte = dto.maxAge;
    }

    const where = {
      ...(dto.vacancyId ? { vacancyId: dto.vacancyId } : {}),
      ...(dto.gender ? { gender: dto.gender } : {}),
      ...(normalizedCity
        ? {
            city: {
              contains: normalizedCity,
              mode: 'insensitive',
            },
          }
        : {}),
      ...(dto.educationLevel ? { educationLevel: dto.educationLevel } : {}),
      ...(dto.minExperienceYears !== undefined
        ? {
            experienceYears: {
              gte: dto.minExperienceYears,
            },
          }
        : {}),
      ...(normalizedSkills.length
        ? {
            skills: {
              hasEvery: normalizedSkills,
            },
          }
        : {}),
      ...(Object.keys(ageFilter).length ? { age: ageFilter } : {}),
      ...(dto.employmentType
        ? {
            vacancy: {
              employmentType: dto.employmentType,
            },
          }
        : {}),
    } satisfies Prisma.CandidateWhereInput;

    const total = await this.prisma.candidate.count({ where });
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(requestedPage, totalPages);

    const items = await this.prisma.candidate.findMany({
      where,
      include: {
        vacancy: true,
      },
      orderBy: [{ experienceYears: 'desc' }, { fullName: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      total,
      page,
      pageSize,
      totalPages,
      items,
    };
  }
}
