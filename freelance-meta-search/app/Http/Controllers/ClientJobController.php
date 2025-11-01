<?php

namespace App\Http\Controllers;

use App\Models\Job;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClientJobController extends Controller
{
    /**
     * POST /api/jobs
     * Create a new job for the authenticated client.
     */
    public function store(Request $request)
    {
        $user = $request->user(); // already authenticated + role:client via middleware

        // Validate input
        $data = $request->validate([
            'title'       => ['required', 'string', 'max:160'],
            'company'     => ['nullable', 'string', 'max:160'],
            'location'    => ['nullable', 'string', 'max:160'],

            'rate_type'   => ['nullable', 'string', Rule::in(['unknown','hourly','daily','monthly','yearly','fixed'])],
            'rate_min'    => ['nullable', 'numeric', 'gte:0'],
            'rate_max'    => ['nullable', 'numeric', 'gte:rate_min'],

            // Accept either an array OR a comma-separated string
            'skills_json' => ['nullable', 'array'],
            'skills'      => ['nullable', 'string'], // fallback; will be parsed

            'description' => ['nullable', 'string', 'max:2000'],
            'remote_ok'   => ['nullable', 'boolean'],
        ]);

        // Normalize skills (prefer skills_json array; else parse CSV in skills)
        $skills = $data['skills_json'] ?? [];
        if (empty($skills) && !empty($data['skills'])) {
            $skills = collect(explode(',', (string) $data['skills']))
                ->map(fn ($s) => trim($s))
                ->filter()
                ->values()
                ->take(50) // reasonable cap
                ->all();
        }

        // Build + save
        $job = new Job();
        $job->client_id   = $user->id;
        $job->title       = $data['title'];
        $job->company     = $data['company']     ?? null;
        $job->location    = $data['location']    ?? null;
        $job->rate_type   = $data['rate_type']   ?? 'unknown';
        $job->rate_min    = $data['rate_min']    ?? null;
        $job->rate_max    = $data['rate_max']    ?? null;
        $job->skills_json = $skills;
        $job->description = $data['description'] ?? null;
        $job->remote_ok   = (bool) ($data['remote_ok'] ?? true);
        $job->status      = 'open'; // default
        $job->save();

        return response()->json($job, 201);
    }

    /**
     * GET /api/jobs/my
     * List the authenticated client's jobs (paginated).
     */
    public function myJobs(Request $request)
    {
        $user = $request->user();

        $perPage = (int) $request->integer('per_page', 12);
        $perPage = max(1, min($perPage, 100));

        $q = Job::query()
            ->where('client_id', $user->id)
            ->latest('id');

        // Optional filters (status=open|active|completed)
        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        $rows = $q->paginate($perPage);

        return response()->json($rows);
    }
}