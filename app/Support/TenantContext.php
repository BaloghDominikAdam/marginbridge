<?php

namespace App\Support;

use App\Models\Organization;

class TenantContext
{
    private ?int $organizationId = null;

    private ?Organization $organization = null;

    public function set(?Organization $organization): void
    {
        $this->organization = $organization;
        $this->organizationId = $organization?->id;
    }

    public function setId(?int $organizationId): void
    {
        if ($this->organizationId !== $organizationId) {
            $this->organization = null;
        }
        $this->organizationId = $organizationId;
    }

    public function id(): ?int
    {
        return $this->organizationId;
    }

    public function organization(): ?Organization
    {
        if ($this->organization === null && $this->organizationId !== null) {
            $this->organization = Organization::find($this->organizationId);
        }

        return $this->organization;
    }

    public function check(): bool
    {
        return $this->organizationId !== null;
    }

    public function clear(): void
    {
        $this->organization = null;
        $this->organizationId = null;
    }
}