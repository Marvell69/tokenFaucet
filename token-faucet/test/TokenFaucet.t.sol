// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.19;

import {Test} from "forge-std/Test.sol";
import {TokenFaucet, CooldownNotElapsed, MaxSupplyExceeded} from "../src/TokenFaucet.sol";

contract TokenFaucetTest is Test {
    TokenFaucet faucet;
    address owner = address(0xABCD);
    address user = address(0x1234);

    function setUp() public {
        vm.prank(owner);
        faucet = new TokenFaucet();
    }

    function test_requestTokenInitialSuccess() public {
        vm.prank(user);
        faucet.requestToken();
        assertEq(faucet.balanceOf(user), 100 * 10 ** 18);
        assertEq(faucet.isRequestAvailable(user), false);
    }

    function test_requestTokenCooldownRevert() public {
        vm.prank(user);
        faucet.requestToken();

        vm.warp(block.timestamp + 1 hours);
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(CooldownNotElapsed.selector, 23 hours));
        faucet.requestToken();
    }

    function test_requestTokenAfter24H() public {
        vm.prank(user);
        faucet.requestToken();

        vm.warp(block.timestamp + 24 hours + 1);
        vm.prank(user);
        faucet.requestToken();
        assertEq(faucet.balanceOf(user), 200 * 10 ** 18);
        assertEq(faucet.isRequestAvailable(user), false);
    }

    function test_mintByOwner() public {
        vm.prank(owner);
        faucet.mint(user, 500 * 10 ** 18);
        assertEq(faucet.balanceOf(user), 500 * 10 ** 18);
    }

    function test_mintByNonOwnerFail() public {
        vm.prank(user);
        vm.expectRevert();
        faucet.mint(user, 1 * 10 ** 18);
    }

    function test_mintExceedsMaxSupply() public {
        uint256 current = faucet.totalSupply();
        uint256 remaining = faucet.MAX_SUPPLY() - current;

        vm.prank(owner);
        vm.expectRevert(abi.encodeWithSelector(MaxSupplyExceeded.selector, remaining + 1, remaining));
        faucet.mint(user, remaining + 1);
    }

    function test_nextRequestTime() public {
        vm.prank(user);
        faucet.requestToken();

        vm.warp(block.timestamp + 2 hours);
        uint256 left = faucet.nextRequestTime(user);
        assertEq(left, 22 hours);
    }
}

