<?php

test('registration screen is unavailable', function () {
    $response = $this->get('/register');

    $response->assertNotFound();
});

test('registration endpoint is unavailable', function () {
    $response = $this->post('/register', [
        'name' => 'Unexpected User',
        'email' => 'unexpected@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response->assertNotFound();
});
