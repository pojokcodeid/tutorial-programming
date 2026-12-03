<?php

namespace App\Listeners;

use App\Events\TicketCreated;
use App\Jobs\SendTicketDigestJob;
use Illuminate\Contracts\Queue\ShouldQueue;

class QueueTicketNotification implements ShouldQueue
{
    public function handle(TicketCreated $event): void
    {
        SendTicketDigestJob::dispatch($event->ticket->id);
    }
}
