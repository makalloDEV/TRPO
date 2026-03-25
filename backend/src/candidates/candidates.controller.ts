import { Controller, Get, Query } from '@nestjs/common';
import { CandidatesService } from './candidates.service';
import { SearchCandidatesDto } from './dto/search-candidates.dto';

@Controller('candidates')
export class CandidatesController {
  constructor(private readonly candidatesService: CandidatesService) {}

  @Get()
  search(@Query() query: SearchCandidatesDto) {
    return this.candidatesService.search(query);
  }
}

