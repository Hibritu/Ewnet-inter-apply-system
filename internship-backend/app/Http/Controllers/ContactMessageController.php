<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    // 🚀 Public: Store contact message (No auth required)
    public function store(Request $request)
    {
        $request->validate([
            'name'    => 'required|string|max:255',
            'email'   => 'required|email',
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
        ]);

        $message = ContactMessage::create($request->all());

        return response()->json([
            'message' => 'Contact message sent successfully!',
            'data' => $message
        ], 201);
    }

    // 🔐 Admin: View all messages (should be protected via middleware)
    public function index()
    {
        return response()->json(ContactMessage::latest()->get());
    }

    // 🔐 Admin: Show single message
    public function show($id)
    {
        $message = ContactMessage::findOrFail($id);
        return response()->json($message);
    }

    // 🔐 Admin: Update a message (optional)
    public function update(Request $request, $id)
    {
        $message = ContactMessage::findOrFail($id);

        $request->validate([
            'name'    => 'sometimes|string|max:255',
            'email'   => 'sometimes|email',
            'subject' => 'sometimes|string|max:255',
            'message' => 'sometimes|string',
        ]);

        $message->update($request->only(['name', 'email', 'subject', 'message']));

        return response()->json([
            'message' => 'Contact message updated successfully!',
            'data' => $message
        ]);
    }

    // 🔐 Admin: Delete a message
    public function destroy($id)
    {
        $message = ContactMessage::findOrFail($id);
        $message->delete();

        return response()->json([
            'message' => 'Contact message deleted successfully!'
        ]);
    }
}
