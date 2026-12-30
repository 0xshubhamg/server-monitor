import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Param,
  Post,
} from '@nestjs/common';
import { LogAnalysisService } from './log-analysis.service';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '@/auth/current-user.decorator';
import type { ICurrentUser } from '@/auth/current-user.interface';
import { IngestAuth } from '@/auth/auth.decorator';

@ApiTags('log-analysis')
@ApiBearerAuth() // uses INGEST_KEY, not the operator API_KEY
@Controller('log-analysis')
export class LogAnalysisController {
  constructor(private readonly logAnalysisService: LogAnalysisService) {}

  @IngestAuth()
  @ApiBody({ type: Array<Record<string, any>> })
  @HttpCode(200)
  @Post('ingest/:jobId')
  ingestLogs(
    @Param('jobId') jobId: string,
    @Body() body: Array<Record<string, any>>,
    @CurrentUser() currentUser: ICurrentUser,
  ) {
    if (
      !Array.isArray(body) ||
      !body.every((log) => log instanceof Object && !Array.isArray(log))
    ) {
      throw new BadRequestException('Body must be a list of log objects');
    }
    return this.logAnalysisService.ingestLogs(jobId, currentUser.id, body);
  }
}
