// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.19;

import {Script, console} from "forge-std/Script.sol";
import {TokenFaucet} from "../src/TokenFaucet.sol";

contract DeployScript is Script {
    function setUp() public {}

    function run() public {
        vm.startBroadcast();

        TokenFaucet faucet = new TokenFaucet();

        vm.stopBroadcast();

        console.log("TokenFaucet deployed at:", address(faucet));
    }
}
