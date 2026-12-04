<?php

namespace app\services;

use app\models\Estilo;
use app\repositories\EstiloRepository;

class EstiloService {
    private EstiloRepository $estiloRepository;

    public function __construct() {
        $this->estiloRepository = new EstiloRepository();
    }

    public function insert(Estilo $estilo): int|false {
        return $this->estiloRepository->insert($estilo);
    }

    public function criarDeArray(array $dados): int|false {
        $estilo = Estilo::arrayParaObjeto($dados);
        return $this->estiloRepository->insert($estilo);
    }

    public function getEstiloById(int $id): ?Estilo {
        return $this->estiloRepository->getEstiloById($id);
    }

    public function getAll(): array {
        return $this->estiloRepository->getAll();
    }

    public function update(Estilo $estilo): bool {
        return $this->estiloRepository->update($estilo);
    }

    public function delete(int $id): bool {
        return $this->estiloRepository->delete($id);
    }
}
