<?php

namespace App\Http\Controllers;

use App\Models\Job;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClientJobController extends Controller
{
 
    public function store(Request $request)
    {
        $user = $request->user(); // authenticated client

        // Validate input
        $data = $request->validate([
            'title'       => ['required', 'string', 'max:160'],
            'company'     => ['nullable', 'string', 'max:160'],
            'location'    => ['nullable', 'string', 'max:160'],

            'rate_type'   => ['nullable', 'string', Rule::in(['unknown','hourly','daily','monthly','yearly','fixed'])],
            'rate_min'    => ['nullable', 'numeric', 'gte:0'],
            'rate_max'    => ['nullable', 'numeric', 'gte:rate_min'],
            'skills_json' => ['nullable', 'array'],
            'skills'      => ['nullable', 'string'], 
            'description' => ['nullable', 'string', 'max:2000'],
            'remote_ok'   => ['nullable', 'boolean'],
        ]);

      //Nomralize skills
        $skills = $data['skills_json'] ?? [];
        if (empty($skills) && !empty($data['skills'])) {
            $skills = collect(explode(',', (string) $data['skills']))
                ->map(fn ($s) => trim($s))
                ->filter()
                ->values()
                ->take(50) 
                ->all();
        }

      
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
        $job->status      = 'open'; 
        $job->save();

        return response()->json($job, 201);
    }

   
    public function myJobs(Request $request)
    {
        $user = $request->user();

        $perPage = (int) $request->integer('per_page', 12);
        $perPage = max(1, min($perPage, 100));

        $q = Job::query()
            ->where('client_id', $user->id)
            ->latest('id');

        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        $rows = $q->paginate($perPage);

        return response()->json($rows);
    }
}