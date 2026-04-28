import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

@Injectable()
export class NotificationsServerService {
    private clients: Map<number, Subject<any>> = new Map();

    subscribeToNotifications(userId: number) {
        const previous = this.clients.get(userId);
        if (previous && !previous.closed) {
            previous.complete();
        }
        const subject = new Subject<any>();
        this.clients.set(userId, subject);
        return subject;
    }

    unsubscribeFromNotifications(userId: number) {
        const client = this.clients.get(userId);
        if (client)
        {
            client.complete(); // closes stream properly
            this.clients.delete(userId);
        }
    }

    notify(userId: number, notification: any) {
        this.clients.get(userId)?.next(notification);
    }

}
