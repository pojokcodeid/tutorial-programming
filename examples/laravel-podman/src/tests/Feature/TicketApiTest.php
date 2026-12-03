<?php

namespace Tests\Feature;

use App\Events\TicketCreated;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TicketApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_ticket_and_dispatch_event(): void
    {
        Event::fake([TicketCreated::class]);
        $user = User::factory()->create(['role' => 'user']);
        Sanctum::actingAs($user, ['tickets:read', 'tickets:write']);

        $response = $this->postJson('/api/v1/tickets', [
            'subject' => 'Permintaan akses staging',
            'message' => 'Mohon aktifkan akun staging untuk tim QA.',
            'priority' => 'high',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.subject', 'Permintaan akses staging');

        $this->assertDatabaseHas('tickets', ['user_id' => $user->id]);
        Event::assertDispatched(TicketCreated::class);
    }

    public function test_regular_user_cannot_view_another_users_ticket(): void
    {
        $owner = User::factory()->create(['role' => 'user']);
        $other = User::factory()->create(['role' => 'user']);
        $ticket = Ticket::create([
            'user_id' => $owner->id,
            'subject' => 'Tiket rahasia',
            'message' => 'Detail kendala internal.',
            'status' => 'open',
            'priority' => 'normal',
        ]);

        Sanctum::actingAs($other, ['tickets:read']);

        $this->getJson("/api/v1/tickets/{$ticket->id}")->assertForbidden();
    }
}
