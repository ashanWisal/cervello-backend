// session.serializer.ts
// import { UserService } from '@app/modules/user/user.service';
import { Injectable } from '@nestjs/common';
import { PassportSerializer } from '@nestjs/passport';

@Injectable()
export class SessionSerializer extends PassportSerializer {
  serializeUser() {
    // user: any, done: Function
    // done(null, user.id); // Use unique identifier
  }

  async deserializeUser() {
    // payload: any, done: Function
    // You should inject and use your UserService here
    // const user = await this.userService.findByEmail(payload);
    // done(null, user);
  }

  constructor() {
    // private readonly userService: UserService
    super();
  }
}
