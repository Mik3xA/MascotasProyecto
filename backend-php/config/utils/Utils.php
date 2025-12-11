<?php
namespace Config\utils;
use Ramsey\Uuid\Uuid as uuid;

class Utils {
    public static function uuid (){
        return uuid::uuid4()->toString();
    }
}