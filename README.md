# 1Now Lockout Support

An interactive client-support prototype for handling renter lockouts during active vehicle rentals.

## Live Prototype

[Open the working 1Now Lockout Support prototype](https://claude.ai/public/artifacts/1fc0ff2a-4ee2-4b43-b1d1-c8779ddf6df2)
## Source Code

[View the Claude-generated React/JSX source code](src/LockoutSupportTool.jsx)

## Problem

A renter who is locked out during an active rental needs a fast response. Before recommending an action, the operator must check the renter’s safety, identity, booking status, and available vehicle-access options.

## Solution

This prototype provides an operator-facing intake and triage flow. It collects the relevant case information, evaluates the situation, generates a support ticket, assigns a priority, and recommends the appropriate resolution or escalation.

## Supported Scenarios

* Authorized remote-unlock review
* Emergency escalation when the renter is unsafe
* Identity-verification requirement
* Roadside assistance or replacement-key delivery
* Completed or inactive booking review
* Invalid booking detection

## Decision Priority

1. Renter safety
2. Identity verification
3. Booking validity and status
4. Remote-unlock availability
5. Appropriate resolution or escalation

## Demo Bookings

The prototype uses fictional mock data:

* `1NOW-1001` — Sarah Johnson — Tesla Model 3 — remote unlock available
* `1NOW-1002` — Michael Brown — Toyota Corolla — remote unlock unavailable
* `1NOW-1003` — Emily Davis — completed booking

## Important Notice

This prototype simulates client-support triage only. It does not connect to a real vehicle or authorize an actual unlock.

## Built With

Created as an interactive Claude Artifact for the 1Now Client Success and Support assessment.
