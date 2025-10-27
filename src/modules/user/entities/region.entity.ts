import { TableAlias } from '@database/enums/table-alias.enum';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { Shipment } from '@app/modules/shipment/entities/shipment.entity';

@Entity(TableAlias.REGION)
export class RegionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column()
  currency_name: string;

  @Column()
  currency_code: string;

  @Column()
  country_code: string;

  @Column()
  dial_code: string;

  @Column()
  currency_symbol: string;

  @OneToMany(() => User, (user) => user.region)
  users: User[];

  @OneToMany(() => Shipment, (shipment) => shipment.pickup_region)
  pickup_shipments: Shipment[];

  @OneToMany(() => Shipment, (shipment) => shipment.drop_off_region)
  drop_off_shipments: Shipment[];
}
