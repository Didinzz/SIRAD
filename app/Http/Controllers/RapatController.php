<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class RapatController extends Controller
{
    public function index()
    {
        $meetings = []; // nanti isi dari DB: [{id,title,start,end,...}]
        return Inertia::render('Rapat/Index', compact('meetings'));
    }
}
