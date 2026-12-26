import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { PropertiesModule } from './properties/properties.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ResidentAreasModule } from './resident-areas/resident-areas.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { PropertyMediaModule } from './property-media/property-media.module.js';

@Module({
  imports: [AppConfigModule, PrismaModule, AuthModule, PropertiesModule, ResidentAreasModule, FavoritesModule, PropertyMediaModule],
  controllers: [],
  providers: [],
})
export class AppModule { }
