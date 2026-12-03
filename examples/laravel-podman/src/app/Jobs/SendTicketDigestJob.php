<?php

namespace App\Jobs;

use App\Models\Ticket;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendTicketDigestJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;
    public int $backoff = 10;

    public function __construct(public readonly int $ticketId)
    {
    }

    public function handle(): void
    {
        $ticket = Ticket::query()->with('user')->find($this->ticketId);
        if (! $ticket) {
            return;
        }

        Log::info('Ringkasan tiket diproses worker', [
            'ticket_id' => $ticket->id,
            'subject' => $ticket->subject,
            'owner' => $ticket->user?->email,
        ]);
    }
}
