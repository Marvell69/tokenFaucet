export const TokenFaucetABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address,address) view returns (uint256)",
  "function MAX_SUPPLY() view returns (uint256)",
  "function isRequestAvailable(address) view returns (bool)",
  "function nextRequestTime(address) view returns (uint256)",
  "function requestToken()",
  "function mint(address,uint256)",
  "function transfer(address,uint256) returns (bool)",
];
